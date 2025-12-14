from rest_framework.response import Response
from rest_framework import status
import requests  
from .admin_sdk import sendEmailVerification, verifyIdToken, refreshIdToken, revokeAllTokens 
from .config import auth, FIREBASE_API_KEY
from backend.models import Users
from firebase_admin import auth as admin_auth
import re
from django.http import HttpResponseRedirect
import os
import logging

logger = logging.getLogger(__name__)

FIREBASE_API_KEY = os.getenv('FIREBASE_API_KEY')
CLIENT_ID = os.getenv('FIREBASE_CLIENT_ID')
CLIENT_SECRET = os.getenv('FIREBASE_CLIENT_SECRET')
PRODUCTION_URL = os.getenv('PRODUCTION_URL')

APP_SCHEME = "trip2share"

def fbError(e):
    try:
        payload = e.args[1]
        if isinstance(payload, str):
            import json
            payload = json.loads(payload)
        return payload.get("error", {}).get("message", str(e))
    except Exception:
        return str(e)


def signUpUser(request):
    email = request.data.get("email")
    password = request.data.get("password")

    if not email or not password:
        return Response(
            {
                "status": status.HTTP_400_BAD_REQUEST,
                "message": "Email i hasło są wymagane.",
                "data": None
            },
            status=status.HTTP_400_BAD_REQUEST
        )

    if Users.objects.filter(email=email).exists():
        return Response(
            {
                "status": status.HTTP_409_CONFLICT,
                "message": "Email już istnieje.",
                "data": None
            },
            status=status.HTTP_409_CONFLICT
        )

    try:
        fb_user = auth.create_user_with_email_and_password(email, password)
        fb_uid = fb_user.get("localId")
        id_token = fb_user.get("idToken")
    except Exception as e:
        err = fbError(e)
        
        if "EMAIL_EXISTS" in err:
            return Response(
                {
                    "status": status.HTTP_409_CONFLICT,
                    "message": "Email już istnieje.",
                    "data": None
                },
                status=status.HTTP_409_CONFLICT
            )
        elif "INVALID_EMAIL" in err:
            return Response(
                {
                    "status": status.HTTP_400_BAD_REQUEST,
                    "message": "INVALID_EMAIL",
                    "data": None
                },
                status=status.HTTP_400_BAD_REQUEST
            )
        elif "WEAK_PASSWORD" in err:
            return Response(
                {
                    "status": status.HTTP_400_BAD_REQUEST,
                    "message": "WEAK_PASSWORD",
                    "data": None
                },
                status=status.HTTP_400_BAD_REQUEST
            )
        
        return Response(
            {
                "status": status.HTTP_400_BAD_REQUEST,
                "message": err,
                "data": None
            },
            status=status.HTTP_400_BAD_REQUEST
        )

    if not fb_uid:
        return Response(
            {
                "status": status.HTTP_502_BAD_GATEWAY,
                "message": "Firebase nie zwrócił localId.",
                "data": None
            },
            status=status.HTTP_502_BAD_GATEWAY
        )

    db_user, _ = Users.objects.get_or_create(
        firebase_uid=fb_uid,
        defaults={"email": email},
    )

    try:
        sendEmailVerification(id_token)
    except Exception as e:
        error_str = str(e)
        import traceback
        
        return Response(
            {
                "status": status.HTTP_500_INTERNAL_SERVER_ERROR,
                "message": f"Błąd wysyłania emaila: {error_str}",
                "data": None
            },
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )

    return Response(
        {
            "status": status.HTTP_201_CREATED,
            "message": "Rejestracja pomyślna. Sprawdź swój email, aby potwierdzić adres.",
            "data": {
                "localId": fb_uid,
                "email": email,
                "emailVerified": False,
                "message": "Email weryfikacyjny został wysłany na Twój adres."
            }
        },
        status=status.HTTP_201_CREATED
    )


def signInUser(request):
    email = request.data.get("email")
    password = request.data.get("password")

    if not email or not password:
        return Response(
            {
                "status": status.HTTP_400_BAD_REQUEST,
                "message": "Email i hasło są wymagane.",
                "data": None
            },
            status=status.HTTP_400_BAD_REQUEST
        )

    user_db = Users.objects.filter(email=email).first()
    
    if user_db and not user_db.verified:
        return Response(
            {
                "status": status.HTTP_403_FORBIDDEN,
                "message": "Konto nie jest zweryfikowane. Sprawdź email.",
                "data": {
                    "requiresVerification": True,
                    "email": email
                }
            },
            status=status.HTTP_403_FORBIDDEN
        )

    try:
        login_result = auth.sign_in_with_email_and_password(email, password)
        fb_uid = login_result.get("localId")
        id_token = login_result.get("idToken")
        refresh_token = login_result.get("refreshToken")

        if not fb_uid or not id_token:
            return Response(
                {
                    "status": status.HTTP_502_BAD_GATEWAY,
                    "message": "Błąd logowania.",
                    "data": None
                },
                status=status.HTTP_502_BAD_GATEWAY
            )

        return Response(
            {
                "status": status.HTTP_200_OK,
                "message": "Success",
                "data": {
                    "localId": fb_uid,
                    "email": email,
                    "idToken": id_token,
                    "refreshToken": refresh_token,
                    "emailVerified": True,
                }
            },
            status=status.HTTP_200_OK
        )

    except Exception as e:
        err = fbError(e)
        if "INVALID_PASSWORD" in err or "EMAIL_NOT_FOUND" in err:
            return Response(
                {
                    "status": status.HTTP_401_UNAUTHORIZED,
                    "message": "Nieprawidłowy email lub hasło.",
                    "data": None
                },
                status=status.HTTP_401_UNAUTHORIZED
            )
        return Response(
            {
                "status": status.HTTP_400_BAD_REQUEST,
                "message": err,
                "data": None
            },
            status=status.HTTP_400_BAD_REQUEST
        )


def refreshToken(request):
    refresh_token = request.data.get("refreshToken")
    if not refresh_token:
        return Response(
            {
                "status": status.HTTP_400_BAD_REQUEST,
                "message": "refreshToken is required",
                "data": None
            },
            status=status.HTTP_400_BAD_REQUEST
        )
    try:
        data = refreshIdToken(refresh_token)
        return Response({"status": status.HTTP_200_OK, "message": "Success", "data": data}, status=status.HTTP_200_OK)
    except Exception as e:
        return Response({"status": status.HTTP_401_UNAUTHORIZED, "message": str(e), "data": None}, status=status.HTTP_401_UNAUTHORIZED)
    
    
def logoutUser(request):
    user = request.user
    uid = getattr(user, "uid", None)
    if not user or not uid:
        return Response({"message": "Unauthorized"}, status=status.HTTP_401_UNAUTHORIZED)
    try:
        revokeAllTokens(uid)
    except Exception as e:
        return Response({"message": str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
    return Response({"message": "Logged out."}, status=status.HTTP_200_OK)

def verifyEmailFromCode(request):
    oob_code = request.data.get("oobCode")
    
    if not oob_code:
        return Response(
            {
                "status": status.HTTP_400_BAD_REQUEST,
                "message": "oobCode jest wymagany.",
                "data": None
            },
            status=status.HTTP_400_BAD_REQUEST
        )
    
    try:
        url = f"https://identitytoolkit.googleapis.com/v1/accounts:update?key={FIREBASE_API_KEY}"

        payload = {
            "oobCode": oob_code
        }
        
        response = requests.post(url, json=payload, timeout=10)
        
        if response.status_code != 200:
            data = response.json()
            error_msg = data.get("error", {}).get("message", "Weryfikacja nie powiodła się")
            
            if "INVALID_OOB_CODE" in error_msg:
                return Response(
                    {
                        "status": status.HTTP_400_BAD_REQUEST,
                        "message": "Kod weryfikacyjny już został użyty lub wygasł.",
                        "data": None
                    },
                    status=status.HTTP_400_BAD_REQUEST
                )
            
            return Response(
                {
                    "status": status.HTTP_400_BAD_REQUEST,
                    "message": error_msg,
                    "data": None
                },
                status=status.HTTP_400_BAD_REQUEST
            )
        
        response_data = response.json()
        verified_email = response_data.get("email")

        if verified_email:
            Users.objects.filter(email=verified_email).update(verified=True)
        
        return Response(
            {
                "status": status.HTTP_200_OK,
                "message": "Email został pomyślnie zweryfikowany! Teraz możesz się zalogować.",
                "data": response_data
            },
            status=status.HTTP_200_OK
        )
    
    except Exception as e:
        import traceback
        return Response(
            {
                "status": status.HTTP_500_INTERNAL_SERVER_ERROR,
                "message": f"Błąd weryfikacji: {str(e)}",
                "data": None
            },
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )

def resendVerificationEmail(request):
    email = request.data.get("email")
    
    if not email:
        return Response(
            {
                "status": status.HTTP_400_BAD_REQUEST,
                "message": "Email jest wymagany.",
                "data": None
            },
            status=status.HTTP_400_BAD_REQUEST
        )
    
    try:
        user = Users.objects.filter(email=email).first()
        if not user:
            return Response(
                {
                    "status": status.HTTP_404_NOT_FOUND,
                    "message": "Użytkownik nie znaleziony.",
                    "data": None
                },
                status=status.HTTP_404_NOT_FOUND
            )
        
        try:
            action_code_settings = admin_auth.ActionCodeSettings(
                url="https://nonharmoniously-indusial-tristian.ngrok-free.dev",
                handle_code_in_app=True
            )
            
            verification_link = admin_auth.generate_email_verification_link(
                email,
                action_code_settings
            )
            
            url = f"https://identitytoolkit.googleapis.com/v1/accounts:sendOobCode?key={FIREBASE_API_KEY}"
            
            payload = {
                "requestType": "VERIFY_EMAIL",
                "email": email,
                "continueUrl": "https://nonharmoniously-indusial-tristian.ngrok-free.dev" 
            }

            response = requests.post(url, json=payload, timeout=10)
            
            if response.status_code != 200:
                error_data = response.json()
                error_msg = error_data.get("error", {}).get("message", "Nieznany błąd")
                if "TOO_MANY_ATTEMPTS" in error_msg:
                     return Response({"status": status.HTTP_429_TOO_MANY_REQUESTS, "message": "Przed kolejnym wysłaniem maila musisz chwilę odczekać. Spróbuj ponownie za kilka minut.", "data": None}, status=status.HTTP_429_TOO_MANY_REQUESTS)
                return Response({"status": status.HTTP_400_BAD_REQUEST, "message": f"Błąd Firebase: {error_msg}", "data": None}, status=status.HTTP_400_BAD_REQUEST)
            
            return Response(
                {
                    "status": status.HTTP_200_OK,
                    "message": "Email weryfikacyjny został wysłany ponownie.",
                    "data": None
                },
                status=status.HTTP_200_OK
            )
            
        except Exception as e:
            error_str = str(e)
            
            if "No user record found" in error_str:
                return Response(
                    {
                        "status": status.HTTP_404_NOT_FOUND,
                        "message": "Użytkownik nie znaleziony w Firebase.",
                        "data": None
                    },
                    status=status.HTTP_404_NOT_FOUND
                )
            
            if "TOO_MANY_ATTEMPTS" in error_str or "TOO_MANY_ATTEMPTS_TRY_LATER" in error_str:
                return Response(
                    {
                        "status": status.HTTP_429_TOO_MANY_REQUESTS,
                        "message": "Przed kolejnym wysłaniem maila musisz chwilę odczekać. Spróbuj ponownie za minutę.",
                        "data": None
                    },
                    status=status.HTTP_429_TOO_MANY_REQUESTS
                )
            
            return Response(
                {
                    "status": status.HTTP_500_INTERNAL_SERVER_ERROR,
                    "message": f"Błąd wysyłania emaila: {error_str}",
                    "data": None
                },
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )
    
    except Exception as e:
        return Response(
            {
                "status": status.HTTP_500_INTERNAL_SERVER_ERROR,
                "message": f"Błąd: {str(e)}",
                "data": None
            },
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )



def _extract_oob_code_from_url(url):
    match = re.search(r'oobCode=([^&]+)', url)
    if match:
        return match.group(1)
    return None


def passwordResetUser(request):
    email = request.data.get("email")
    
    if not email:
        return Response({
            "status": status.HTTP_400_BAD_REQUEST,
            "message": "Email jest wymagany.",
            "data": None
        }, status=status.HTTP_400_BAD_REQUEST)
    
    try:
        user = Users.objects.filter(email=email).first()
        if not user:
            return Response({
                "status": status.HTTP_404_NOT_FOUND,
                "message": "Użytkownik nie znaleziony.",
                "data": None
            }, status=status.HTTP_404_NOT_FOUND)
    
        
        try:
            from firebase_admin import auth as admin_auth
            import requests
            action_code_settings = admin_auth.ActionCodeSettings(
                url="http://localhost:8081/reset-password", 
                handle_code_in_app=True
            )
            
            reset_link = admin_auth.generate_password_reset_link(
                email,
                action_code_settings
            )
            
            oob_code = _extract_oob_code_from_url(reset_link)
            
            url = f"https://identitytoolkit.googleapis.com/v1/accounts:sendOobCode?key={FIREBASE_API_KEY}"
            
            payload = {
                "requestType": "PASSWORD_RESET",
                "email": email
            }
            
            response = requests.post(url, json=payload, timeout=10)
            
            if response.status_code != 200:
                data = response.json()
                error_msg = data.get("error", {}).get("message", "Błąd wysyłania emaila")
                
                return Response({
                    "status": status.HTTP_500_INTERNAL_SERVER_ERROR,
                    "message": f"Błąd wysyłania emaila: {error_msg}",
                    "data": None
                }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
            
            return Response({
                "status": status.HTTP_200_OK,
                "message": "Email do resetowania hasła został wysłany.",
                "data": {
                    "oobCode": oob_code
                }
            }, status=status.HTTP_200_OK)
            
        except Exception as e:
            import traceback
            
            return Response({
                "status": status.HTTP_500_INTERNAL_SERVER_ERROR,
                "message": f"Błąd wysyłania emaila: {str(e)}",
                "data": None
            }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
    
    except Exception as e:
        import traceback
        
        return Response({
            "status": status.HTTP_500_INTERNAL_SERVER_ERROR,
            "message": f"Błąd: {str(e)}",
            "data": None
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

def confirmPasswordResetUser(request):
    oob_code = request.data.get("oobCode")
    new_password = request.data.get("newPassword")
    
    if not oob_code or not new_password:
        return Response(
            {
                "status": status.HTTP_400_BAD_REQUEST,
                "message": "Kod i nowe hasło są wymagane.",
                "data": None
            },
            status=status.HTTP_400_BAD_REQUEST
        )
    
    try:
        url = f"https://identitytoolkit.googleapis.com/v1/accounts:resetPassword?key={FIREBASE_API_KEY}"
        
        payload = {
            "oobCode": oob_code,
            "newPassword": new_password
        }
        
        response = requests.post(url, json=payload, timeout=10)
        
        if response.status_code != 200:
            data = response.json()
            error_msg = data.get("error", {}).get("message", "Błąd resetowania hasła")
            
            return Response(
                {
                    "status": status.HTTP_400_BAD_REQUEST,
                    "message": error_msg,
                    "data": None
                },
                status=status.HTTP_400_BAD_REQUEST
            )
        
        return Response(
            {
                "status": status.HTTP_200_OK,
                "message": "Hasło zostało pomyślnie zmienione.",
                "data": None
            },
            status=status.HTTP_200_OK
        )
    
    except Exception as e:
        import traceback
        
        return Response(
            {
                "status": status.HTTP_500_INTERNAL_SERVER_ERROR,
                "message": f"Błąd: {str(e)}",
                "data": None
            },
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )
        
def googleSignInUser(request):
    access_token = request.data.get("accessToken")
    
    if not access_token:
        return Response(
            {
                "status": status.HTTP_400_BAD_REQUEST,
                "message": "Access token jest wymagany.",
                "data": None
            },
            status=status.HTTP_400_BAD_REQUEST
        )
    
    try:
        url = f"https://identitytoolkit.googleapis.com/v1/accounts:signInWithIdp?key={FIREBASE_API_KEY}"
        
        payload = {
            "postBody": f"id_token={access_token}&providerId=google.com",
            "requestUri": "http://localhost:8000",
            "returnIdpCredential": True,
            "returnSecureToken": True
        }
        
        response = requests.post(url, json=payload, timeout=10)
        
        if response.status_code != 200:
            data = response.json()
            error_msg = data.get("error", {}).get("message", "Błąd logowania z Google")
            
            return Response(
                {
                    "status": status.HTTP_400_BAD_REQUEST,
                    "message": error_msg,
                    "data": None
                },
                status=status.HTTP_400_BAD_REQUEST
            )
        
        data = response.json()
        
        email = data.get("email")
        fb_uid = data.get("localId")
        id_token = data.get("idToken")
        
        db_user, created = Users.objects.get_or_create(
            firebase_uid=fb_uid,
            defaults={"email": email},
        )
        
        if not created:
            db_user.email = email
            db_user.save()
        
        return Response(
            {
                "status": status.HTTP_200_OK,
                "message": "Zalogowano z Google",
                "data": {
                    "localId": fb_uid,
                    "email": email,
                    "idToken": id_token,
                    "emailVerified": data.get("emailVerified", True),
                }
            },
            status=status.HTTP_200_OK
        )
    
    except Exception as e:        
        return Response(
            {
                "status": status.HTTP_500_INTERNAL_SERVER_ERROR,
                "message": f"Błąd: {str(e)}",
                "data": None
            },
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )

def startGoogleAuthentication(request):
    app_redirect_uri = request.GET.get('redirect_uri')
    if not app_redirect_uri:
        return Response(
            {
                "status": status.HTTP_400_BAD_REQUEST,
                "message": "Brak URI do aplikacji",
                "data": None,
            },
            status=status.HTTP_400_BAD_REQUEST,
        )
    
    allowed_schemes = ['trip2share://', 'exp://', 'http://']
    if not any(app_redirect_uri.startswith(scheme) for scheme in allowed_schemes):
        return Response(
            {
                "status": status.HTTP_400_BAD_REQUEST,
                "message": "URI jest niedozwolony",
                "data": None,
            },
            status=status.HTTP_400_BAD_REQUEST,
        )

    google_redirect_uri = f"{PRODUCTION_URL}/firebase/google-oauth-callback/"
    if not google_redirect_uri:
        return Response(
            {
                "status": status.HTTP_400_BAD_REQUEST,
                "message": "Brak URI dla Google Oauth",
                "data": None,
            },
            status=status.HTTP_400_BAD_REQUEST,
        )
    
    auth_url = (
        f"https://accounts.google.com/o/oauth2/v2/auth?"
        f"client_id={CLIENT_ID}&"
        f"redirect_uri={google_redirect_uri}&"
        f"response_type=code&"
        f"scope=email%20profile&"
        f"access_type=offline&"
        f"state={app_redirect_uri}"
    )

    return HttpResponseRedirect(auth_url)

def handleGoogleAuthenticationCallback(request):    
    app_redirect_uri = request.GET.get('state')
    if not app_redirect_uri:
        return Response(
            {
                "status": status.HTTP_400_BAD_REQUEST,
                "message": "Brakuje url do przekierowania po autentykacji",
                "data": None,
            },
            status=status.HTTP_400_BAD_REQUEST,
        )  

    code = request.GET.get('code')
    if not code:
        return HttpResponseRedirect(f"{app_redirect_uri}")

    return HttpResponseRedirect(f"{app_redirect_uri}?code={code}")

def signInUserWithAuthorizationCode(request):
    try:
        code = request.data.get('code')
        google_redirect_uri = f"{PRODUCTION_URL}/firebase/google-oauth-callback/"
        token_url = "https://oauth2.googleapis.com/token"
        token_data = {
            "code": code,
            "client_id": CLIENT_ID,
            "client_secret": CLIENT_SECRET,
            "redirect_uri": google_redirect_uri,
            "grant_type": "authorization_code",
        }
        
        token_response = requests.post(token_url, data=token_data, timeout=10)

        if token_response.status_code != 200:
            error_data = token_response.json()
            return Response(
                {
                    "status": status.HTTP_400_BAD_REQUEST,
                    "message": f"Błąd wymiany kodu na token: {error_data.get('error_description', 'unknown')}",
                    "data": None,
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        token_json = token_response.json()
        google_id_token = token_json.get("id_token")

        firebase_url = f"https://identitytoolkit.googleapis.com/v1/accounts:signInWithIdp?key={FIREBASE_API_KEY}"
        firebase_payload = {
            "postBody": f"id_token={google_id_token}&providerId=google.com",
            "requestUri": "http://localhost:8000",
            "returnIdpCredential": True,
            "returnSecureToken": True,
        }
        
        firebase_response = requests.post(firebase_url, json=firebase_payload, timeout=10)

        if firebase_response.status_code != 200:
            error_data = firebase_response.json()
            return Response(
                {
                    "status": status.HTTP_400_BAD_REQUEST,
                    "message": f"Błąd logowania Firebase: {error_data}",
                    "data": None,
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        firebase_data = firebase_response.json()
        email = firebase_data.get("email")
        fb_uid = firebase_data.get("localId")
        firebase_id_token = firebase_data.get("idToken")
        refresh_token = firebase_data.get("refreshToken")

        user, created = Users.objects.get_or_create(
            firebase_uid=fb_uid,
            defaults={
                "email": email,
                "verified": True
            },
        )
        if not created:
            user.email = email
            if not user.verified:
                user.verified = True
            user.save()

        return Response(
            {
                "status": status.HTTP_200_OK,
                "message": "Zalogowano z Google",
                "data": {
                    "localId": fb_uid,
                    "email": email,
                    "idToken": firebase_id_token,
                    "refreshToken": refresh_token,
                },
            },
            status=status.HTTP_200_OK,
        )

    except Exception as e:
        return Response(
            {
                "status": status.HTTP_500_INTERNAL_SERVER_ERROR,
                "message": f"Błąd: {str(e)}",
                "data": None,
            },
            status=status.HTTP_500_INTERNAL_SERVER_ERROR,
        )


def handleEmailVerificationLanding(request):
    mode = request.GET.get('mode')
    oob_code = request.GET.get('oobCode')
    api_key = os.getenv('FIREBASE_API_KEY')

    EXPO_SERVER_URL = "192.168.1.86:8081" # do usuniecia w produkcji
    deep_link = f"exp://{EXPO_SERVER_URL}/--/login?verified=true" # do usuniecia w produkcji
    
    # deep_link = f"{APP_SCHEME}://login?verified=true" # do odkomentowania w produkcji
    
    if mode == 'verifyEmail' and oob_code:
        try:
            url = f"https://identitytoolkit.googleapis.com/v1/accounts:update?key={api_key}"
            payload = {"oobCode": oob_code}
            
            response = requests.post(url, json=payload, timeout=10)
            
            data = response.json()
            verified_email = data.get("email")
                
            if verified_email:
                Users.objects.filter(email=verified_email).update(verified=True)
                
            return HttpResponseRedirect(deep_link)

        except Exception as e:
            return HttpResponse(f"Wystąpił błąd serwera: {str(e)}", status=500)
            
    return HttpResponse("Nieprawidłowe żądanie.", status=400)

    
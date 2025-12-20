from rest_framework.response import Response
from rest_framework import status
import requests  
from .admin_sdk import sendEmailVerification, verifyIdToken, refreshIdToken, revokeAllTokens 
from .config import auth, FIREBASE_API_KEY
from backend.models import Users
from firebase_admin import auth as admin_auth
import re
from django.http import HttpResponseRedirect, HttpResponse
import os
import logging

logger = logging.getLogger(__name__)

FIREBASE_API_KEY = os.getenv('FIREBASE_API_KEY')
CLIENT_ID = os.getenv('FIREBASE_CLIENT_ID')
CLIENT_SECRET = os.getenv('FIREBASE_CLIENT_SECRET')
PRODUCTION_URL = os.getenv('PRODUCTION_URL')

APP_SCHEME = os.getenv('APP_SCHEME')
EXPO_DEV_IP = os.getenv('EXPO_DEV_IP')

ACTION_HANDLER_URL = f"{PRODUCTION_URL}/firebase/auth-action/"
EXPO_LOGIN_PAGE_URL = f"{APP_SCHEME}://{EXPO_DEV_IP}/--/login"
EXPO_RESET_PASSWORD_URL = f"{APP_SCHEME}://{EXPO_DEV_IP}/--/reset-password"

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
    name = request.data.get("name") 

    if not email or not password or not name:
        return Response({"status": status.HTTP_400_BAD_REQUEST, "message": "Email, hasło i nazwa są wymagane.", "data": None}, status=status.HTTP_400_BAD_REQUEST)

    if Users.objects.filter(email=email).exists():
        return Response({"status": status.HTTP_409_CONFLICT, "message": "Email już istnieje.", "data": None}, status=status.HTTP_409_CONFLICT)

    try:
        fb_user = auth.create_user_with_email_and_password(email, password)
        fb_uid = fb_user.get("localId")
        id_token = fb_user.get("idToken")
        
        try:
             admin_auth.update_user(fb_uid, display_name=name)
        except:
             pass 

    except Exception as e:
        err = fbError(e)
        if "EMAIL_EXISTS" in err:
            return Response({"status": status.HTTP_409_CONFLICT, "message": "Email już istnieje.", "data": None}, status=status.HTTP_409_CONFLICT)
        elif "INVALID_EMAIL" in err:
            return Response({"status": status.HTTP_400_BAD_REQUEST, "message": "INVALID_EMAIL", "data": None}, status=status.HTTP_400_BAD_REQUEST)
        elif "WEAK_PASSWORD" in err:
            return Response({"status": status.HTTP_400_BAD_REQUEST, "message": "WEAK_PASSWORD", "data": None}, status=status.HTTP_400_BAD_REQUEST)
        
        return Response({"status": status.HTTP_400_BAD_REQUEST, "message": err, "data": None}, status=status.HTTP_400_BAD_REQUEST)

    if not fb_uid:
        return Response({"status": status.HTTP_502_BAD_GATEWAY, "message": "Firebase nie zwrócił localId.", "data": None}, status=status.HTTP_502_BAD_GATEWAY)

    db_user, _ = Users.objects.get_or_create(
        firebase_uid=fb_uid, 
        defaults={
            "email": email,
            "name": name 
        }
    )

    try:
        sendEmailVerification(id_token, continue_url=ACTION_HANDLER_URL)
    except Exception as e:
        error_str = str(e)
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
            "message": "Rejestracja pomyślna. Sprawdź swój email.",
            "data": {
                "localId": fb_uid,
                "email": email,
                "emailVerified": False,
                "message": "Email weryfikacyjny został wysłany.",
                "currentUser": {
                    "id": str(db_user.id),
                    "email": db_user.email,
                    "name": db_user.name,
                    "firebase_uid": db_user.firebase_uid
                }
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
        
        if not user_db:
             user_db = Users.objects.filter(email=email).first()

        current_user_data = None
        if user_db:
            current_user_data = {
                "id": str(user_db.id),
                "email": user_db.email,
                "name": user_db.name,
                "firebase_uid": user_db.firebase_uid
            }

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
                    "currentUser": current_user_data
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
        error_message = str(e)
        if "TOKEN_EXPIRED" in error_message or "INVALID_REFRESH_TOKEN" in error_message:
            return Response(
                {
                    "status": status.HTTP_401_UNAUTHORIZED,
                    "message": "REFRESH_TOKEN_EXPIRED",
                    "data": {"requiresReauth": True}
                },
                status=status.HTTP_401_UNAUTHORIZED
            )
        return Response(
            {
                "status": status.HTTP_401_UNAUTHORIZED,
                "message": error_message,
                "data": None
            },
            status=status.HTTP_401_UNAUTHORIZED
        )
    
    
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
        return Response({"status": status.HTTP_400_BAD_REQUEST, "message": "Email jest wymagany.", "data": None}, status=status.HTTP_400_BAD_REQUEST)
    
    try:
        user = Users.objects.filter(email=email).first()
        if not user:
            return Response({"status": status.HTTP_404_NOT_FOUND, "message": "Użytkownik nie znaleziony.", "data": None}, status=status.HTTP_404_NOT_FOUND)
        
        try:
            if not user.firebase_uid:
                 return Response({"status": status.HTTP_500_INTERNAL_SERVER_ERROR, "message": "Brak firebase_uid w bazie.", "data": None}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

            custom_token = admin_auth.create_custom_token(user.firebase_uid)
            custom_token_str = custom_token.decode('utf-8') if isinstance(custom_token, bytes) else custom_token

            exchange_url = f"https://identitytoolkit.googleapis.com/v1/accounts:signInWithCustomToken?key={FIREBASE_API_KEY}"
            exchange_response = requests.post(exchange_url, json={"token": custom_token_str, "returnSecureToken": True}, timeout=10)
            
            if exchange_response.status_code != 200:
                 return Response({"status": status.HTTP_500_INTERNAL_SERVER_ERROR, "message": "Błąd autoryzacji technicznej.", "data": None}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
            
            id_token = exchange_response.json().get("idToken")

            sendEmailVerification(id_token, continue_url=ACTION_HANDLER_URL)
            
            return Response({"status": status.HTTP_200_OK, "message": "Email weryfikacyjny został wysłany ponownie.", "data": None}, status=status.HTTP_200_OK)
            
        except ValueError as ve:
             err_msg = str(ve)
             if "TOO_MANY_ATTEMPTS" in err_msg:
                 return Response({"status": status.HTTP_429_TOO_MANY_REQUESTS, "message": "Zbyt wiele prób. Odczekaj chwilę.", "data": None}, status=status.HTTP_429_TOO_MANY_REQUESTS)
             return Response({"status": status.HTTP_400_BAD_REQUEST, "message": f"Błąd Firebase: {err_msg}", "data": None}, status=status.HTTP_400_BAD_REQUEST)

        except Exception as e:
            return Response({"status": status.HTTP_500_INTERNAL_SERVER_ERROR, "message": f"Błąd operacji: {str(e)}", "data": None}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
    
    except Exception as e:
        return Response({"status": status.HTTP_500_INTERNAL_SERVER_ERROR, "message": f"Błąd: {str(e)}", "data": None}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


def _extract_oob_code_from_url(url):
    match = re.search(r'oobCode=([^&]+)', url)
    if match:
        return match.group(1)
    return None


def passwordResetUser(request):
    email = request.data.get("email")
    if not email:
        return Response({"status": status.HTTP_400_BAD_REQUEST, "message": "Email jest wymagany.", "data": None}, status=status.HTTP_400_BAD_REQUEST)
    
    try:
        user = Users.objects.filter(email=email).first()
        if not user:
            return Response({"status": status.HTTP_404_NOT_FOUND, "message": "Użytkownik nie znaleziony.", "data": None}, status=status.HTTP_404_NOT_FOUND)
    
        try:
            url = f"https://identitytoolkit.googleapis.com/v1/accounts:sendOobCode?key={FIREBASE_API_KEY}"
            
            payload = {
                "requestType": "PASSWORD_RESET",
                "email": email,
                "continueUrl": ACTION_HANDLER_URL
            }
            
            response = requests.post(url, json=payload, timeout=10)
            
            if response.status_code != 200:
                data = response.json()
                error_msg = data.get("error", {}).get("message", "Błąd wysyłania emaila")
                return Response({"status": status.HTTP_500_INTERNAL_SERVER_ERROR, "message": f"Błąd wysyłania emaila: {error_msg}", "data": None}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
            
            return Response({"status": status.HTTP_200_OK, "message": "Email do resetowania hasła został wysłany.", "data": None}, status=status.HTTP_200_OK)
            
        except Exception as e:
            return Response({"status": status.HTTP_500_INTERNAL_SERVER_ERROR, "message": f"Błąd połączenia: {str(e)}", "data": None}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
    except Exception as e:
        return Response({"status": status.HTTP_500_INTERNAL_SERVER_ERROR, "message": f"Błąd: {str(e)}", "data": None}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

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
        display_name = data.get("displayName", "Użytkownik Google")

        db_user, created = Users.objects.get_or_create(
            firebase_uid=fb_uid,
            defaults={
                "email": email,
                "name": display_name
            },
        )
        
        if not created:
            db_user.email = email
            if not db_user.name and display_name:
                db_user.name = display_name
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
                    "currentUser": {
                        "id": str(db_user.id),
                        "email": db_user.email,
                        "name": db_user.name,
                        "firebase_uid": db_user.firebase_uid
                    }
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
        display_name = firebase_data.get("displayName", "Użytkownik Google") 

        user, created = Users.objects.get_or_create(
            firebase_uid=fb_uid,
            defaults={
                "email": email,
                "verified": True,
                "name": None 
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
                    "currentUser": {
                        "id": str(user.id),
                        "email": user.email,
                        "name": user.name,
                        "firebase_uid": user.firebase_uid
                    }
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


def handleAuthActionRedirect(request):
    mode = request.GET.get('mode')
    oob_code = request.GET.get('oobCode')

    if mode == 'verifyEmail' and oob_code:
        deep_link = f"{EXPO_LOGIN_PAGE_URL}?verified=true"

        try:
            url = f"https://identitytoolkit.googleapis.com/v1/accounts:update?key={FIREBASE_API_KEY}"
            payload = {"oobCode": oob_code}
            response = requests.post(url, json=payload, timeout=10)
            
            if response.status_code == 200:
                data = response.json()
                verified_email = data.get("email")
                if verified_email:
                    Users.objects.filter(email=verified_email).update(verified=True)
                
                return HttpResponseRedirect(deep_link)
            else:
                return HttpResponse("Błąd weryfikacji linku.", status=400)
        except Exception as e:
            return HttpResponse(f"Wystąpił błąd serwera: {str(e)}", status=500)

    elif mode == 'resetPassword' and oob_code:
        deep_link = f"{EXPO_RESET_PASSWORD_URL}?oobCode={oob_code}"
        return HttpResponseRedirect(deep_link)

    return HttpResponse("Nieprawidłowe żądanie.", status=400)

def updateUserData(request):
    firebase_user = request.user 
    uid = getattr(firebase_user, 'uid', None)

    if not uid:
        return Response({"message": "Błąd autoryzacji"}, status=status.HTTP_401_UNAUTHORIZED)

    try:
        db_user = Users.objects.get(firebase_uid=uid)
    except Users.DoesNotExist:
        return Response({"message": "Użytkownik nie istnieje w bazie"}, status=status.HTTP_404_NOT_FOUND)

    name = request.data.get("name")
    
    if name is not None:
        db_user.name = name
        db_user.save()
        
        return Response({
            "status": status.HTTP_200_OK,
            "message": "Profil zaktualizowany",
            "data": {
                "id": str(db_user.id),
                "email": db_user.email,
                "name": db_user.name,
                "firebase_uid": db_user.firebase_uid
            }
        })
    
    return Response({
        "status": status.HTTP_400_BAD_REQUEST,
        "message": "Brak danych do aktualizacji"
    }, status=status.HTTP_400_BAD_REQUEST)
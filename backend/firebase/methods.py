from rest_framework.response import Response
from rest_framework import status
import requests  
from .admin_sdk import sendEmailVerification, verifyIdToken, refreshIdToken, revokeAllTokens 
from .config import auth, FIREBASE_API_KEY
from backend.models import Users
from firebase_admin import auth as admin_auth
import re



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

    try:
        existing_user = Users.objects.get(email=email)
        return Response(
            {
                "status": status.HTTP_409_CONFLICT,
                "message": "Email już istnieje.",
                "data": None
            },
            status=status.HTTP_409_CONFLICT
        )
    except Users.DoesNotExist:
        pass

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

        try:
            decoded_token = verifyIdToken(id_token)
            
            email_verified = decoded_token.get("email_verified", False)
        except Exception as e:
            import traceback
            return Response(
                {
                    "status": status.HTTP_401_UNAUTHORIZED,
                    "message": f"Nie udało się zweryfikować tokena: {str(e)}",
                    "data": None
                },
                status=status.HTTP_401_UNAUTHORIZED
            )

        if not email_verified:
            return Response(
                {
                    "status": status.HTTP_403_FORBIDDEN,
                    "message": "Twój email nie został zweryfikowany. Sprawdź swoją skrzynkę email i kliknij na link weryfikacyjny.",
                    "data": {
                        "emailVerified": False,
                        "email": email,
                        "requiresVerification": True
                    }
                },
                status=status.HTTP_403_FORBIDDEN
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
                    "emailVerified": email_verified,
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
        return Response({"message": "refreshToken required"}, status=status.HTTP_400_BAD_REQUEST)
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
                        "message": "Kod weryfikacyjny już został użyty. Jeśli potrzebujesz nowego kodu, poproś o ponowne wysłanie emaila.",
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
        
        return Response(
            {
                "status": status.HTTP_200_OK,
                "message": "Email został pomyślnie zweryfikowany! Teraz możesz się zalogować.",
                "data": response.json()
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
            firebase_user = admin_auth.get_user_by_email(email)
            
            action_code_settings = admin_auth.ActionCodeSettings(
                url="http://localhost:8081/?mode=verifyEmail",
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
            }
            
            response = requests.post(url, json=payload, timeout=10)
            
            if response.status_code != 200:
                error_data = response.json()
                error_msg = error_data.get("error", {}).get("message", "Nieznany błąd")
                
                if "TOO_MANY_ATTEMPTS" in error_msg or "TOO_MANY_ATTEMPTS_TRY_LATER" in error_msg:
                    return Response(
                        {
                            "status": status.HTTP_429_TOO_MANY_REQUESTS,
                            "message": "Przed kolejnym wysłaniem maila musisz chwilę odczekać. Spróbuj ponownie za kilka minut.",
                            "data": None
                        },
                        status=status.HTTP_429_TOO_MANY_REQUESTS
                    )
                
                return Response(
                    {
                        "status": status.HTTP_400_BAD_REQUEST,
                        "message": f"Błąd Firebase: {error_msg}",
                        "data": None
                    },
                    status=status.HTTP_400_BAD_REQUEST
                )
            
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
            "requestUri": "http://localhost:8081/google-login-callback",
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
        import traceback
        
        return Response(
            {
                "status": status.HTTP_500_INTERNAL_SERVER_ERROR,
                "message": f"Błąd: {str(e)}",
                "data": None
            },
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )

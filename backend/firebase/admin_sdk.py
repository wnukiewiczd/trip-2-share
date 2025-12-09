import os
import requests
import firebase_admin
from firebase_admin import credentials, initialize_app, auth as admin_auth
from django.utils import timezone
from .config import FIREBASE_API_KEY, FIREBASE_PRIVATE_KEY, FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL


if not (FIREBASE_PROJECT_ID and FIREBASE_CLIENT_EMAIL and FIREBASE_PRIVATE_KEY):
    raise EnvironmentError("Missing Firebase configuration in environment variables. Set FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL, FIREBASE_PRIVATE_KEY")

if "\\n" in FIREBASE_PRIVATE_KEY:
    FIREBASE_PRIVATE_KEY = FIREBASE_PRIVATE_KEY.replace("\\n", "\n")

cred_dict = {
    "type": "service_account",
    "project_id": FIREBASE_PROJECT_ID,
    "private_key_id": "DUMMY",
    "private_key": FIREBASE_PRIVATE_KEY,
    "client_email": FIREBASE_CLIENT_EMAIL,
    "client_id": "DUMMY",
    "auth_uri": "https://accounts.google.com/o/oauth2/auth",
    "token_uri": "https://oauth2.googleapis.com/token",
    "auth_provider_x509_cert_url": "https://www.googleapis.com/oauth2/v1/certs",
    "client_x509_cert_url": f"https://www.googleapis.com/robot/v1/metadata/x509/{FIREBASE_CLIENT_EMAIL}",
}

try:
    firebase_admin.get_app()
except ValueError:
    cred = credentials.Certificate(cred_dict)
    firebase_admin.initialize_app(cred)


def verifyIdToken(id_token: str, check_revoked: bool = True):
    return admin_auth.verify_id_token(id_token, check_revoked=check_revoked)


def revokeAllTokens(uid: str):
    admin_auth.revoke_refresh_tokens(uid)


def refreshIdToken(refresh_token: str):
    url = f"https://securetoken.googleapis.com/v1/token?key={FIREBASE_API_KEY}"
    payload = {"grant_type": "refresh_token", "refresh_token": refresh_token}
    r = requests.post(url, data=payload, timeout=10)
    if r.status_code != 200:
        raise ValueError(f"Refresh error: {r.text}")

    data = r.json()
    return {
        "idToken": data.get("id_token"),
        "refreshToken": data.get("refresh_token"),
        "userId": data.get("user_id"),
        "expiresIn": int(data.get("expires_in", 0)),
        "issuedAt": timezone.now(),
    }

def sendEmailVerification(id_token: str):
    url = f"https://identitytoolkit.googleapis.com/v1/accounts:sendOobCode?key={FIREBASE_API_KEY}"
    
    payload = {
        "requestType": "VERIFY_EMAIL",
        "idToken": id_token
    }
    try:
        response = requests.post(url, json=payload, timeout=10)
        
        if response.status_code != 200:
            raise ValueError(f"Błąd wysyłania emaila: {response.text}")
        
        result = response.json()
        print(f"[DEBUG] Success response: {result}")
        return result
    
    except Exception as e:
        print(f"[ERROR] sendEmailVerification error: {str(e)}")
        raise


def sendEmailVerificationLink(email: str):
    url = f"https://identitytoolkit.googleapis.com/v1/accounts:sendOobCode?key={FIREBASE_API_KEY}"
    
    payload = {
        "requestType": "VERIFY_EMAIL",
        "email": email
    }
    
    try:
        response = requests.post(url, json=payload, timeout=10)
        
        if response.status_code != 200:
            error_data = response.json()
            error_msg = error_data.get("error", {}).get("message", "Nieznany błąd")
            raise ValueError(f"Firebase error: {error_msg}")
        
        result = response.json()
        print(f"[DEBUG] Email verification sent successfully: {result}")
        return result
    
    except Exception as e:
        print(f"[ERROR] sendEmailVerificationLink error: {str(e)}")
        raise

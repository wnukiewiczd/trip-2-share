from django.apps import apps
from django.contrib.auth import get_user_model
from rest_framework.authentication import BaseAuthentication, get_authorization_header
from rest_framework import exceptions
from .admin_sdk import verifyIdToken
from backend.models import Users
from firebase_admin import auth as admin_auth


class SimpleFirebaseUser:
    def __init__(self, uid, email=""):
        self.uid = uid
        self.email = email
    @property
    def is_authenticated(self):
        return True
    def __str__(self):
        return self.uid


class FirebaseAuthentication(BaseAuthentication):
    keyword = b"bearer"

    def authenticate(self, request):
        parts = get_authorization_header(request).split()
        if not parts:
            return None
        if parts[0].decode("utf-8").lower() != "bearer":
            return None
        if len(parts) == 1:
            raise exceptions.AuthenticationFailed("Bearer token missing")
        if len(parts) > 2:
            raise exceptions.AuthenticationFailed("Invalid Authorization header format")

        token = parts[1].decode("utf-8")
        try:
            decoded = verifyIdToken(token)
        except admin_auth.RevokedIdTokenError:
            raise exceptions.AuthenticationFailed("Token revoked")
        except admin_auth.ExpiredIdTokenError:
            raise exceptions.AuthenticationFailed("Token expired")
        except admin_auth.InvalidIdTokenError:
            raise exceptions.AuthenticationFailed("Invalid token")
        except Exception:
            raise exceptions.AuthenticationFailed("Authentication error")

        uid = decoded.get("uid") or decoded.get("sub")
        email = decoded.get("email", "")
        if not uid:
            raise exceptions.AuthenticationFailed("Token missing uid")

        Users.objects.get_or_create(firebase_uid=uid, defaults={"email": email})

        return SimpleFirebaseUser(uid, email), decoded
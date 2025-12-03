from rest_framework.response import Response
from rest_framework import status
from .admin_sdk import refreshIdToken, revokeAllTokens
from backend.models import Users
from .config import auth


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
                "message": "Email and password are required.",
                "data": None
            },
            status=status.HTTP_400_BAD_REQUEST
        )

    try:
        fb_user = auth.create_user_with_email_and_password(email, password)
        fb_uid = fb_user.get("localId")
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
                "message": "Firebase did not return localId.",
                "data": None
            },
            status=status.HTTP_502_BAD_GATEWAY
        )

    db_user, _ = Users.objects.get_or_create(
        firebase_uid=fb_uid,
        defaults={"email": email},
    )

    return Response(
        {
            "status": status.HTTP_201_CREATED,
            "message": "Success",
            "data": {
                "localId": fb_uid,
                "email": email,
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

        return Response(
            {
                "status": status.HTTP_200_OK,
                "message": "Success",
                "data": {
                    "localId": fb_uid,
                    "email": email,
                    "idToken": id_token,
                    "refreshToken": refresh_token,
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
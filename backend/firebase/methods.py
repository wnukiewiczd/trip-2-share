import json
from django.http import JsonResponse
from backend.models import Users
from .auth import auth


def fbError(e):
    try:
        payload = e.args[1]
        if isinstance(payload, str):
            payload = json.loads(payload)
        return payload.get("error", {}).get("message", str(e))
    except Exception:
        return str(e)


def createUser(request):
    try:
        data = json.loads(request.body.decode("utf-8"))
        email = data.get("email")
        password = data.get("password")

        if not email or not password:
            return JsonResponse({"detail": "Email and password are required."}, status=400)

        try:
            fb_user = auth.create_user_with_email_and_password(email, password)
            fb_uid = fb_user.get("localId")
        except Exception as e:
            err = fbError(e)
            if "EMAIL_EXISTS" in err:
                return JsonResponse({"detail": "Email już istnieje."}, status=409)
            return JsonResponse({"detail": err}, status=400)

        if not fb_uid:
            return JsonResponse({"detail": "Firebase did not return localId."}, status=502)

        db_user, _ = Users.objects.get_or_create(
            firebase_uid=fb_uid,
            defaults={"email": email},
        )

        return JsonResponse(
            {
                "localId": fb_uid,
                "email": email,
            },
            status=201,
        )

    except Exception as e:
        return JsonResponse({"detail": str(e)}, status=400)


def signInUser(request):
    try:
        data = json.loads(request.body.decode("utf-8"))
        email = data.get("email")
        password = data.get("password")

        if not email or not password:
            return JsonResponse({"detail": "Email i hasło są wymagane."}, status=400)

        try:
            login_result = auth.sign_in_with_email_and_password(email, password)
            fb_uid = login_result.get("localId")
            id_token = login_result.get("idToken")
            refresh_token = login_result.get("refreshToken")
            
            if not fb_uid or not id_token:
                return JsonResponse({"detail": "Błąd logowania."}, status=502)

            return JsonResponse(
                {
                    "localId": fb_uid,
                    "email": email,
                    "idToken": id_token,
                    "refreshToken": refresh_token,
                },
                status=200,
            )

        except Exception as e:
            err = fbError(e)
            if "INVALID_PASSWORD" in err or "EMAIL_NOT_FOUND" in err:
                return JsonResponse({"detail": "Nieprawidłowy email lub hasło."}, status=401)
            return JsonResponse({"detail": err}, status=400)

    except Exception as e:
        return JsonResponse({"detail": str(e)}, status=400)

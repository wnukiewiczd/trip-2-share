import json
from django.http import JsonResponse
from backend.models import Users
from .auth import authe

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
            fb_user = authe.create_user_with_email_and_password(email, password)
            fb_uid = fb_user.get("localId")
        except Exception as e:
            err = fbError(e)
            if "EMAIL_EXISTS" in err:
                try:
                    login = authe.sign_in_with_email_and_password(email, password)
                    fb_uid = login.get("localId")
                    if not fb_uid:
                        return JsonResponse({"detail": "Cannot fetch existing user UID."}, status=502)
                    db_user, _ = Users.objects.get_or_create(
                        firebase_uid=fb_uid,
                        defaults={"email": email},
                    )
                    return JsonResponse(
                        {
                            "localId": fb_uid,
                            "email": email,
                        },
                        status=200,
                    )
                except Exception as e2:
                    return JsonResponse({"detail": fbError(e2)}, status=409)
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

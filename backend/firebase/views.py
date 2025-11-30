from rest_framework.response import Response
from rest_framework import status 
from rest_framework.decorators import api_view, permission_classes, authentication_classes
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.authentication import TokenAuthentication
from backend.models import Users 
from .methods import (
    signUpUser, 
    signInUser, 
    verifyEmailFromCode,
    resendVerificationEmail,
    refreshToken,
    logoutUser,
    passwordResetUser,
    confirmPasswordResetUser,
)
import requests
from django.shortcuts import redirect
import os

FIREBASE_API_KEY = os.getenv('FIREBASE_API_KEY')


@api_view(['POST'])
@permission_classes([AllowAny])
@authentication_classes([])
def signUp(request):
    return signUpUser(request)


@api_view(['POST'])
@permission_classes([AllowAny])
@authentication_classes([])
def signIn(request):
    response = signInUser(request)
    return response


@api_view(["POST"])
@permission_classes([AllowAny])
@authentication_classes([]) 
def firebaseRefresh(request):
    return refreshToken(request)

@api_view(["POST"])
@permission_classes([IsAuthenticated])
def firebaseLogout(request):
    return logoutUser(request)  

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def authPing(request):
    return Response({
        "uid": getattr(request.user, "uid", None),
        "email": getattr(request.user, "email", None),
        "claims_sub": request.auth.get("sub"),
        "claims_email": request.auth.get("email"),
    })

@api_view(['POST'])
@permission_classes([AllowAny])
@authentication_classes([])
def verifyEmailView(request):
    from .methods import verifyEmailFromCode
    return verifyEmailFromCode(request)



@api_view(['POST'])
@permission_classes([AllowAny])
def resendVerificationEmail(request):
    from .methods import resendVerificationEmail as resend_func
    return resend_func(request)

@api_view(['POST'])
@permission_classes([AllowAny])
@authentication_classes([])
def passwordReset(request):
    return passwordResetUser(request)

@api_view(['POST'])
@permission_classes([AllowAny])
@authentication_classes([])
def confirmPasswordReset(request):
    return confirmPasswordResetUser(request)


@api_view(['GET', 'POST'])
@permission_classes([AllowAny])
@authentication_classes([])
def googleOAuthStart(request):
    CLIENT_ID = "581083872263-5j3v2utqsugm99iboqqvt24rnfqf3u8r.apps.googleusercontent.com"
    REDIRECT_URI = "http://localhost:8081/callback"
    
    auth_url = (
        f"https://accounts.google.com/o/oauth2/v2/auth?"
        f"client_id={CLIENT_ID}&"
        f"redirect_uri={REDIRECT_URI}&"
        f"response_type=code&"
        f"scope=email%20profile&"
        f"access_type=offline"
    )
    return redirect(auth_url)



@api_view(['POST'])
@permission_classes([AllowAny])
@authentication_classes([])
def googleCallback(request):
    import requests
    
    code = request.data.get('code')
    if not code:
        return Response(
            {
                "status": status.HTTP_400_BAD_REQUEST,
                "message": "Kod autoryzacji jest wymagany",
                "data": None,
            },
            status=status.HTTP_400_BAD_REQUEST,
        )

    try:
        CLIENT_ID = "581083872263-5j3v2utqsugm99iboqqvt24rnfqf3u8r.apps.googleusercontent.com"
        CLIENT_SECRET = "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"
        REDIRECT_URI = "http://localhost:8081/callback"

        token_url = "https://oauth2.googleapis.com/token"
        token_data = {
            "code": code,
            "client_id": CLIENT_ID,
            "client_secret": CLIENT_SECRET,
            "redirect_uri": REDIRECT_URI,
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
            "requestUri": REDIRECT_URI,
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
            defaults={"email": email},
        )
        if not created:
            user.email = email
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
from rest_framework.response import Response
from rest_framework import status 
from rest_framework.decorators import api_view, permission_classes, authentication_classes
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.authentication import TokenAuthentication
from backend.models import Users 
from .methods import (
    signInUserWithAuthorizationCode,
    signUpUser, 
    signInUser, 
    verifyEmailFromCode,
    resendVerificationEmail,
    refreshToken,
    logoutUser,
    passwordResetUser,
    confirmPasswordResetUser,
    startGoogleAuthentication,
    handleGoogleAuthenticationCallback,
    handleEmailVerificationLanding
)
import requests
from django.shortcuts import redirect
import os

FIREBASE_API_KEY = os.getenv('FIREBASE_API_KEY')
CLIENT_ID = os.getenv('FIREBASE_CLIENT_ID')
CLIENT_SECRET = os.getenv('FIREBASE_CLIENT_SECRET')

@api_view(['POST'])
@permission_classes([AllowAny])
@authentication_classes([])
def signUp(request):        
    return signUpUser(request)


@api_view(['POST'])
@permission_classes([AllowAny])
@authentication_classes([])
def signIn(request):
    if request.data.get('email') and request.data.get('password'):
        response = signInUser(request)
    elif request.data.get('code'):
        response = signInUserWithAuthorizationCode(request)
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
def verifyEmail(request):
    return verifyEmailFromCode(request)


@api_view(['POST'])
@permission_classes([AllowAny])
def resendVerificationEmailView(request):
    return resendVerificationEmail(request)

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


@api_view(['GET'])
@permission_classes([AllowAny])
@authentication_classes([])
def googleOAuthStart(request):
    return startGoogleAuthentication(request)


@api_view(['GET'])
@permission_classes([AllowAny])
@authentication_classes([])
def googleOauthCallback(request):
    return handleGoogleAuthenticationCallback(request)


def emailVerificationLanding(request):
    return handleEmailVerificationLanding(request)
from rest_framework.decorators import api_view, permission_classes, authentication_classes
from rest_framework.permissions import AllowAny, IsAuthenticated
from .methods import logoutUser, refreshToken, signUpUser, signInUser
from rest_framework.response import Response


@api_view(['POST'])
@permission_classes([AllowAny])
@authentication_classes([])
def signUp(request):
    return signUpUser(request)


@api_view(['POST'])
@permission_classes([AllowAny])
@authentication_classes([])
def signIn(request):
    return signInUser(request)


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
def auth_ping(request):
    # request.user -> SimpleFirebaseUser, request.auth -> claims z verifyIdToken
    return Response({
        "uid": getattr(request.user, "uid", None),
        "email": getattr(request.user, "email", None),
        "claims_sub": request.auth.get("sub"),
        "claims_email": request.auth.get("email"),
    })
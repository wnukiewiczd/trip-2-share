from rest_framework.decorators import api_view
from django.views.decorators.csrf import csrf_exempt
from .methods import signUpUser, signInUser


@api_view(['POST'])
def signUp(request):
    return signUpUser(request)


@api_view(['POST'])
def signIn(request):
    return signInUser(request)

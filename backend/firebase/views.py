from rest_framework.decorators import api_view
from django.views.decorators.csrf import csrf_exempt
from .methods import createUser, signInUser


@api_view(['POST'])
def signUp(request):
    return createUser(request)


@api_view(['POST'])
def signIn(request):
    return signInUser(request)

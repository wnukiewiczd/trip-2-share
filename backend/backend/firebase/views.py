from rest_framework.decorators import api_view
from .auth import authe
from django.views.decorators.csrf import csrf_exempt
from .methods import createUser

@csrf_exempt
@api_view(['POST'])
def postSignUp(request):
    return createUser(request)

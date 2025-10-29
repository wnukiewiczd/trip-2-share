from rest_framework.decorators import api_view
from django.views.decorators.csrf import csrf_exempt
from .methods import createUser


@api_view(['POST'])
def signUp(request):
    return createUser(request)

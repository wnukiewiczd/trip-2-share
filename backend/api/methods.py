from rest_framework.response import Response
from rest_framework import status

def demandAuthentication(request):
    if not request.user or not request.user.is_authenticated:
        return Response({"status": status.HTTP_401_UNAUTHORIZED, "message": "Authentication credentials were not provided.", "data": None}, status=status.HTTP_401_UNAUTHORIZED)
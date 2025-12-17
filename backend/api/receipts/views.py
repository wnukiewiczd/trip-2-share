
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated, AllowAny
from api.methods import demandAuthentication

from .methods import (
    createReceipt,
    getReceipt,
    getReceipts,
    updateReceipt,
    deleteReceipt,
)

@api_view(['GET', 'POST'])
@permission_classes([AllowAny])
def receipts(request):
    if request.method == 'GET':
        return getReceipts(request)
    
    if request.method == 'POST':
        auth_response = demandAuthentication(request)
        if auth_response:
            return auth_response
        return createReceipt(request)
    
@api_view(['GET', 'PUT', 'DELETE'])
@permission_classes([AllowAny])
def receipt(request, id):
    if request.method == 'GET':
        return getReceipt(request, id)

    if request.method in ['PUT', 'DELETE']:
        auth_response = demandAuthentication(request)
        if auth_response:
            return auth_response

    if request.method == 'PUT':
        return updateReceipt(request, id)
    
    elif request.method == 'DELETE':
        return deleteReceipt(request, id)
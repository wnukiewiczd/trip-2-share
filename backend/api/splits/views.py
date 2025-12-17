from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated, AllowAny
from .methods import deleteReceiptSplit, getSplits, upsertSplits
from api.methods import demandAuthentication

@api_view(['GET', 'DELETE'])
@permission_classes([IsAuthenticated])
def split(request, receipt_id):
    if request.method == 'GET':
        return getSplits(request)

    if request.method == 'DELETE':
        return deleteReceiptSplit(request, receipt_id)

@api_view(['GET', 'POST'])
@permission_classes([AllowAny])
def splits(request):
    if request.method == 'GET':
        return getSplits(request)
    
    if request.method == 'POST':
        auth_response = demandAuthentication(request)
        if auth_response:
            return auth_response
        return upsertSplits(request.data)

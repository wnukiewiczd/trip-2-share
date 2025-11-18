from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from .methods import getSplit, deleteReceiptSplit, getSplits, upsertSplits

@api_view(['GET', 'DELETE'])
@permission_classes([IsAuthenticated])
def split(request, receipt_id):
    if request.method == 'GET':
        return getSplit(receipt_id)

    if request.method == 'DELETE':
        return deleteReceiptSplit(receipt_id)

@api_view(['GET', 'POST'])
@permission_classes([IsAuthenticated])
def splits(request):
    if request.method == 'GET':
        return getSplits(request)
    if request.method == 'POST':
        return upsertSplits(request.data)    
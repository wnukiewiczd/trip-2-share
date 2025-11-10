
from rest_framework.decorators import api_view

from .methods import (
    createReceipt,
    getReceipt,
    getReceipts,
    updateReceipt,
    deleteReceipt,
)

@api_view(['GET', 'POST'])
def receipts(request):
    if request.method == 'GET':
        return getReceipts(request)
    
    if request.method == 'POST':
        return createReceipt(request)
    
@api_view(['GET', 'PUT', 'DELETE'])
def receipt(request, id):
    if request.method == 'GET':
        return getReceipt(request, id)

    if request.method == 'PUT':
        return updateReceipt(request, id)
    
    if request.method == 'DELETE':
        return deleteReceipt(request, id)
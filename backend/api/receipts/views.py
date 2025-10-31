from rest_framework.decorators import api_view, parser_classes
from rest_framework.response import Response
from rest_framework.parsers import MultiPartParser, FormParser
from rest_framework import status
from .crud_methods import (
    createReceipt,
    getReceipt,
    getReceipts,
    updateReceipt,
    deleteReceipt,
)

@api_view(['GET', 'POST'])
@parser_classes([MultiPartParser])
def receipts(request):
    if request.method == 'GET':
        return getReceipts(request)
    
    if request.method == 'POST':
        return createReceipt(request)
    
@api_view(['GET', 'PUT', 'DELETE'])
@parser_classes([MultiPartParser])
def receipt(request, id):
    if request.method == 'GET':
        return getReceipt(request, id)

    if request.method == 'PUT':
        return updateReceipt(request, id)
    
    if request.method == 'DELETE':
        return deleteReceipt(request, id)
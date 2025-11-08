from rest_framework import status
from rest_framework.response import Response
from django.shortcuts import get_object_or_404
from backend.models import Receipt
from .serializers import ReceiptSerializer
from api.ocr_reader.methods import extractReceiptDataFromImageUsingEasyOCR
from api.ocr_reader.easy_ocr.helpers import mergeOcrData 
from api.ocr_reader.methods import extractReceiptDataFromImageUsingGeminiAI



def createReceipt(request):
    data = {}
    for k, v in request.data.items():
        if isinstance(v, list):
            data[k] = v[0]
        else:
            data[k] = v
            
    if data.get('ocr_technology') == 'gemini' or data.get('ocr_technology') is None:
        ocr_data = extractReceiptDataFromImageUsingGeminiAI(request).data
    elif data.get('ocr_technology') == 'easyocr':
        ocr_data = extractReceiptDataFromImageUsingEasyOCR(request).data
    else:
        return Response(
            {'error': 'Invalid OCR technology specified.'},
            status=status.HTTP_400_BAD_REQUEST
        )
    
    data = mergeOcrData(data, ocr_data)

    serializer = ReceiptSerializer(data=data)
    if serializer.is_valid():
        serializer.save()
        return Response(serializer.data, status=status.HTTP_201_CREATED)

    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


def getReceipts(request):
    try:
        receipts = Receipt.objects.all().order_by('-id')
        serializer = ReceiptSerializer(receipts, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)
    except Exception as e:
        return Response({'error': 'Error fetching receipts', 'detail': str(e)}, status=status.HTTP_400_BAD_REQUEST)


def getReceipt(request, id):
    try:
        receipt = get_object_or_404(Receipt, pk=id)
        serializer = ReceiptSerializer(receipt)
        return Response(serializer.data, status=status.HTTP_200_OK)
    except Receipt.DoesNotExist:
        return Response({'error': 'Receipt not found'}, status=status.HTTP_404_NOT_FOUND)


def updateReceipt(request, id):
    receipt = get_object_or_404(Receipt, pk=id)
    data = {}
    for k, v in dict(request.data).items():
        if isinstance(v, list):
            data[k] = v[0]
        else:
            data[k] = v

    if data.get('receipt_image'):
        if data.get('ocr_technology') == 'gemini' or data.get('ocr_technology') is None:
            ocr_data = extractReceiptDataFromImageUsingGeminiAI(request).data
        elif data.get('ocr_technology') == 'easyocr':
            ocr_data = extractReceiptDataFromImageUsingEasyOCR(request).data
        else:
            return Response(
            {'error': 'Invalid OCR technology specified.'},
            status=status.HTTP_400_BAD_REQUEST
        )
        data = mergeOcrData(data, ocr_data)

    serializer = ReceiptSerializer(receipt, data=data, partial=True)
    if serializer.is_valid(raise_exception=True):
        serializer.save()
        return Response(serializer.data, status=status.HTTP_200_OK)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


def deleteReceipt(request, id):
    try:
        receipt = get_object_or_404(Receipt, pk=id)
        receipt.delete()
        return Response({'message': 'Deleted'}, status=status.HTTP_204_NO_CONTENT)
    except Receipt.DoesNotExist:
        return Response({'error': 'Receipt not found'}, status=status.HTTP_404_NOT_FOUND)

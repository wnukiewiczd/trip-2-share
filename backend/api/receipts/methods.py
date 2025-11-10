from rest_framework import status
from rest_framework.response import Response
from django.shortcuts import get_object_or_404
from backend.models import Receipt
from .serializers import ReceiptSerializer
from api.ocr_reader.methods import extractReceiptDataFromImageUsingEasyOCR
from api.ocr_reader.easy_ocr.helpers import mergeOcrData 
from api.ocr_reader.methods import extractReceiptDataFromImageUsingGeminiAI

def createReceipt(request):
    serializer = ReceiptSerializer(data=request.data)
    if serializer.is_valid():
        serializer.save()
        return Response({
                'message': 'Receipt created successfully.',
                'data': serializer.data,
                'status': status.HTTP_201_CREATED
            }, status=status.HTTP_201_CREATED)

    return Response({
                'message': 'Problem while creating a Receipt.',
                'data': serializer.errors or {},
                'status': status.HTTP_400_BAD_REQUEST
            }, status=status.HTTP_400_BAD_REQUEST)


def getReceipts(request):
    try:
        activity_id = request.query_params.get('activity_id', None)
        if activity_id:
            receipts = Receipt.objects.filter(activity_id=activity_id).order_by('-id')
        else:
            receipts = Receipt.objects.all().order_by('-id')
        serializer = ReceiptSerializer(receipts, many=True)
        return Response({
                'message': 'Receipts fetched successfully.',
                'data': serializer.data,
                'status': status.HTTP_200_OK
            }, status=status.HTTP_200_OK) 
    except Exception as e:
        return Response({
                'message': 'Error while fetching Receipts.',
                'data': e,
                'status': status.HTTP_400_BAD_REQUEST
            }, status=status.HTTP_400_BAD_REQUEST) 


def getReceipt(request, id):
    try:
        receipt = get_object_or_404(Receipt, pk=id)
        serializer = ReceiptSerializer(receipt)
        return Response({
                'message': 'Receipt fetched successfully.',
                'data': serializer.data,
                'status': status.HTTP_200_OK
            }, status=status.HTTP_200_OK) 
    except Receipt.DoesNotExist:
        return Response({
                'message': 'Receipt not found.',
                'data': {},
                'status': status.HTTP_404_NOT_FOUND
            }, status=status.HTTP_404_NOT_FOUND)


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
            return Response({
                'message': 'Provided OCR technology is not supported.',
                'data': {},
                'status': status.HTTP_400_BAD_REQUEST
            }, status=status.HTTP_400_BAD_REQUEST) 
        data = mergeOcrData(data, ocr_data)

    serializer = ReceiptSerializer(receipt, data=data, partial=True)
    if serializer.is_valid(raise_exception=True):
        serializer.save()
        return Response({
                'message': 'Receipt updated successfully.',
                'data': serializer.data,
                'status': status.HTTP_200_OK
            }, status=status.HTTP_200_OK) 
    return Response({
                'message': 'Error while updating a receipt.',
                'data': serializer.errors,
                'status': status.HTTP_400_BAD_REQUEST
            }, status=status.HTTP_400_BAD_REQUEST) 


def deleteReceipt(request, id):
    try:
        receipt = get_object_or_404(Receipt, pk=id)
        receipt.delete()
        return Response({
                'message': 'Receipt deleted successfully.',
                'data': {},
                'status': status.HTTP_204_NO_CONTENT
            }, status=status.HTTP_204_NO_CONTENT)
    except Receipt.DoesNotExist:
        return Response({
                'message': 'Receipt not found.',
                'data': {},
                'status': status.HTTP_404_NOT_FOUND
            }, status=status.HTTP_404_NOT_FOUND)

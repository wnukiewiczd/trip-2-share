from rest_framework.response import Response
from rest_framework import status
from .easy_ocr.easyocr import getReceiptDataUsingEasyOCR
from .gemini.gemini import getReceiptDataUsingGemini

def extractReceiptDataFromImageUsingEasyOCR(request):
    image = request.data.get('receipt_image')
    if image is None:
        return Response(
            {'error': 'File "receipt_image" is required.'},
            status=status.HTTP_400_BAD_REQUEST
        )
    
    try:
        receiptData = getReceiptDataUsingEasyOCR(request)
        return Response(receiptData, status=status.HTTP_200_OK)
    except Exception as e:
        return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

def extractReceiptDataFromImageUsingGeminiAI(request):
    image = request.data.get('receipt_image')
    if image is None:
        return Response(
            {'error': 'File "receipt_image" is required.'},
            status=status.HTTP_400_BAD_REQUEST
        )
    
    try:
        receiptData = getReceiptDataUsingGemini(request)
        return Response(receiptData, status=status.HTTP_200_OK)
    except Exception as e:
        return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

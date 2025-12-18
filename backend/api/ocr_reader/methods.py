from rest_framework.response import Response
from rest_framework import status
# from .easy_ocr.easyocr import getReceiptDataUsingEasyOCR
from .gemini.gemini import getReceiptDataUsingGemini
from google.api_core.exceptions import ClientError

# def extractReceiptDataFromImageUsingEasyOCR(request):
#     image = request.data.get('receipt_image')
#     if image is None:
#         return Response({
#                 'message': 'File "receipt_image" is required.',
#                 'data': {},
#                 'status': status.HTTP_400_BAD_REQUEST
#             }, status=status.HTTP_400_BAD_REQUEST) 
    
#     try:
#         receiptData = getReceiptDataUsingEasyOCR(request)
#         return Response({
#                 'message': 'Data extracted successfully.',
#                 'data': receiptData,
#                 'status': status.HTTP_200_OK
#             }, status=status.HTTP_200_OK)
#     except Exception as e:
#         return Response({
#                 'message': 'Error while extracting data from image.',
#                 'data': e,
#                 'status': status.HTTP_500_INTERNAL_SERVER_ERROR
#             }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

def extractReceiptDataFromImageUsingGeminiAI(request):
    image = request.data.get('receipt_image')
    if image is None:
        return Response({
                'message': 'Obraz jest wymagany do przetwarzania.',
                'data': {},
                'status': status.HTTP_400_BAD_REQUEST
            }, status=status.HTTP_400_BAD_REQUEST) 
    
    try:
        receiptData = getReceiptDataUsingGemini(request)
        
        if 'error' in receiptData and receiptData['error'] == 'receipt_not_recognised':
            return Response({
                'message': 'Załączone zdjęcie nie zawiera paragonu.',
                'data': receiptData,
                'status': status.HTTP_422_UNPROCESSABLE_ENTITY
            }, status=status.HTTP_422_UNPROCESSABLE_ENTITY)
        
        return Response({
                'message': 'Data extracted successfully.',
                'data': receiptData,
                'status': status.HTTP_200_OK
            }, status=status.HTTP_200_OK)
    except ClientError as e:
        return Response({
            'message': 'Problem podczas komunikacji z Gemini API.',
            'data': {
                'error_type': 'client_error',
                'details': str(e),
            },
            'status': status.HTTP_502_BAD_GATEWAY
        }, status=status.HTTP_502_BAD_GATEWAY)
    except Exception as e:
        return Response({
            'message': 'Wystąpił problem podczas przetwarzania obrazu.',
            'data': {
                'error_type': e.__class__.__name__,
                'details': str(e),
            },
            'status': status.HTTP_500_INTERNAL_SERVER_ERROR
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

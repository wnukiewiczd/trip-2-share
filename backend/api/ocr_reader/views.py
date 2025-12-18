from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
# from .methods import extractReceiptDataFromImageUsingEasyOCR
from .methods import extractReceiptDataFromImageUsingGeminiAI
from rest_framework.response import Response
from rest_framework import status

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def extractReceiptData(request):
    if request.data.get('ocr_technology') == 'gemini' or request.data.get('ocr_technology') is None:
        return extractReceiptDataFromImageUsingGeminiAI(request)
    # elif request.data.get('ocr_technology') == 'easyocr':
    #     return extractReceiptDataFromImageUsingEasyOCR(request)
    else:
        return Response(
            {'error': 'Invalid OCR technology specified.'},
            status=status.HTTP_400_BAD_REQUEST
        )
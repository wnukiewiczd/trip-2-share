from rest_framework.decorators import api_view
from .methods import extractReceiptDataFromImageUsingEasyOCR

@api_view(['POST'])
def extractReceiptData(request):
    return extractReceiptDataFromImageUsingEasyOCR(request)
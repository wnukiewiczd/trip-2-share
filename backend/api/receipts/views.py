from backend.api.receipts.serializers import ReceiptImageSerializer
from backend.api.receipts.utils.ocr.ocr import fetchReceiptDataFromImage
from rest_framework.decorators import api_view, parser_classes
from rest_framework.response import Response
from rest_framework.parsers import MultiPartParser
from rest_framework import status
from .serializers import ReceiptImageSerializer
import numpy as np
from PIL import Image
from .utils.ocr.ocr import fetchReceiptDataFromImage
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

# Tutaj był konflikt, generalnie jest to obsługa aplikacji mobilnej. Później można to dostosować. Na razie niech zostanie
@api_view(['POST'])
def extractReceiptData(request):
    serializer = ReceiptImageSerializer(data=request.data)

    if serializer.is_valid():
        receipt_image = serializer.validated_data['receipt_image']

        try:
            pil_img = Image.open(receipt_image).convert('RGB')
            rgb_img = np.array(pil_img)
            bgr_img = rgb_img[:, :, ::-1]

            receiptData = fetchReceiptDataFromImage(
                img=bgr_img,
                max_dim=1400,
                scale_for_ocr=1.7,
                langs=['pl', 'en'],
                recog_network='latin_g2'
            )

            return Response({
                'message': 'Receipt data extracted successfully.',
                'data': receiptData,
                'status': status.HTTP_200_OK
            }, status=status.HTTP_200_OK)

        except Exception as e:
            return Response(
                {
                    'message': 'An error occurred while processing the image.',
                    'status': status.HTTP_500_INTERNAL_SERVER_ERROR
                },
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )

    return Response(
        {
            'message': 'An error occurred while validating the input data.',
            'errors': serializer.errors,
            'status': status.HTTP_400_BAD_REQUEST
        },
        status=status.HTTP_400_BAD_REQUEST
    )
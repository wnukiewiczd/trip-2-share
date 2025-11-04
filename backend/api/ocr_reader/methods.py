from api.receipts.serializers import ReceiptImageSerializer
from rest_framework.response import Response
from rest_framework import status
import numpy as np
from PIL import Image
from .easy_ocr.easy_ocr import fetchReceiptDataFromImage

def extractReceiptDataFromImageUsingEasyOCR(request):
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

def extractReceiptDataFromImageUsingGeminiAI(request):
    # Tutaj podlaczenie logiki wykorzystujacej Gemini AI do ekstrakcji danych z obrazu paragonu
    return
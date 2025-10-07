import io
from rest_framework.decorators import api_view
from rest_framework.response import Response
from rest_framework import status
from .serializers import ReceiptImageSerializer
import numpy as np
from PIL import Image
import easyocr
from .utils import image_preprocessing

@api_view(['POST'])
def processData(request):
    serializer = ReceiptImageSerializer(data=request.data)
    if serializer.is_valid():
        receipt_image = serializer.validated_data['receipt_image']

        img = Image.open(receipt_image)
        w, h = img.size
        pixels = w * h
        return Response({'pixels': pixels})
    return Response(serializer.errors)

# Feature/18 START: Endpoint utworzony na potrzeby testów OCR
@api_view(['POST'])
def testOCR(request):
    serializer = ReceiptImageSerializer(data=request.data)
    if serializer.is_valid():
        receipt_image = serializer.validated_data['receipt_image']
        receipt_image_bytes = receipt_image.read()

        image = Image.open(io.BytesIO(receipt_image_bytes))
        preprocessed_image = image_preprocessing.preprocess_receipt_image(image)
        preprocessed_image_bytes = image_preprocessing.pil_to_bytes(preprocessed_image)

        reader = easyocr.Reader(['pl', 'en'])
        result = reader.readtext(preprocessed_image_bytes)
        return Response({'ocr_result': result})
    return Response(serializer.errors)
# Feature/18 END
import io
from rest_framework.decorators import api_view
from rest_framework.response import Response
from rest_framework.decorators import api_view, parser_classes
from rest_framework.parsers import MultiPartParser, FormParser
from rest_framework import status
from .serializers import ReceiptImageSerializer
import numpy as np
from PIL import Image
# import cv2
from .utils.pipelines import process_and_ocr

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
@parser_classes([MultiPartParser, FormParser])
def testOCR(request):
    serializer = ReceiptImageSerializer(data=request.data)
    if serializer.is_valid():
        receipt_image = serializer.validated_data['receipt_image']

        pil_img = Image.open(receipt_image).convert('RGB')
        rgb_img = np.array(pil_img)
        bgr_img = rgb_img[:, :, ::-1] 
        
        result = process_and_ocr(
            bgr_img,
            max_dim=1400,
            scale_for_ocr=1.7,
            langs=['pl', 'en'],
            recog_network='latin_g2'
        )  

        return Response(result)
    return Response(serializer.errors)
# Feature/18 END
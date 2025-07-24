from rest_framework.decorators import api_view
from rest_framework.response import Response
from rest_framework import status
from .serializers import ReceiptImageSerializer

@api_view(['GET'])
def getRoutes(request):
    routes = [
        'GET /api/',
        'GET /api/upload'
    ]
    return Response(routes)

@api_view(['POST'])
def postReceipt(request):
    from PIL import Image
    serializer = ReceiptImageSerializer(data=request.data)
    if serializer.is_valid():
        receipt_image = serializer.validated_data['receipt']

        img = Image.open(receipt_image)
        w, h = img.size
        pixels = w * h
        return Response({'pixels': pixels})
    return Response(serializer.errors)
from rest_framework.decorators import api_view
from .methods import getReceiptDataUsingGemini


@api_view(['POST'])
def geminiTest(request):
    return getReceiptDataUsingGemini(request)
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework import status

from backend.models import PaymentCalculation
from .serializers import PaymentCalculationSerializer


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def paymentCalculations(request, receipt_id):
    try:
        calculations = PaymentCalculation.objects.filter(
            receipt_id=receipt_id
        ).select_related('member', 'receipt', 'activity').order_by('member__nickname')

        serializer = PaymentCalculationSerializer(calculations, many=True)

        return Response({
            'message': 'Payment calculations fetched successfully.',
            'data': serializer.data,
            'status': status.HTTP_200_OK
        }, status=status.HTTP_200_OK)

    except Exception as e:
        return Response({
            'message': 'Error while fetching payment calculations.',
            'data': str(e),
            'status': status.HTTP_400_BAD_REQUEST
        }, status=status.HTTP_400_BAD_REQUEST)

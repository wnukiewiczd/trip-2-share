from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from .methods import getPayment, updatePayment, deletePayment, getPayments, createPayment


@api_view(['GET', 'PUT', 'DELETE'])
@permission_classes([IsAuthenticated])
def payment(request, payment_id):
    if request.method == 'GET':
        return(getPayment(payment_id))

    if request.method == 'PUT':
        return(updatePayment(payment_id, request.data))

    if request.method == 'DELETE':
        return(deletePayment(payment_id))

@api_view(['POST', 'GET'])
@permission_classes([IsAuthenticated])
def payments(request):
    if request.method == 'POST':
        return(createPayment(request.data))

    if request.method == 'GET':
        return(getPayments())
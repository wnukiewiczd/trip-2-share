from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated, AllowAny
from .methods import getPayment, updatePayment, deletePayment, getPayments, createPayment
from api.methods import demandAuthentication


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
@permission_classes([AllowAny])
def payments(request):
    if request.method == 'GET':
        return(getPayments(request))
    
    if request.method == 'POST':
        auth_response = demandAuthentication(request)
        if auth_response:
            return auth_response
        return(createPayment(request.data))
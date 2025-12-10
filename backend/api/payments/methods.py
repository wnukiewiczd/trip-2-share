from backend.models import Payment
from rest_framework.response import Response
from rest_framework import status
from .serializers import PaymentSerializer

def getPayment(payment_id):
    try:
        payment = Payment.objects.get(id=payment_id)
        serializer = PaymentSerializer(payment)
        return Response({
                'message': 'Payment fetched successfully.',
                'data': serializer.data,
                'status': status.HTTP_200_OK
            }, status=status.HTTP_200_OK)
    except Payment.DoesNotExist:
        return Response({
                'message': 'Payment not found.',
                'status': status.HTTP_404_NOT_FOUND
            }, status=status.HTTP_404_NOT_FOUND)
    

def updatePayment(payment_id, data):
    try:
        payment = Payment.objects.get(id=payment_id)
    except Payment.DoesNotExist:
        return Response({
                'message': 'Payment not found.',
                'status': status.HTTP_404_NOT_FOUND
            }, status=status.HTTP_404_NOT_FOUND)

    serializer = PaymentSerializer(payment, data=data, partial=True)
    if serializer.is_valid():
        serializer.save()
        return Response({
                'message': 'Payment updated successfully.',
                'data': serializer.data,
                'status': status.HTTP_200_OK
            }, status=status.HTTP_200_OK)
    return Response({
                'message': 'Error while updating Payment.',
                'data': serializer.errors,
                'status': status.HTTP_400_BAD_REQUEST
            }, status=status.HTTP_400_BAD_REQUEST)


def deletePayment(payment_id):
    try:
        payment = Payment.objects.get(id=payment_id)
        payment.delete()
        return Response({
                'message': 'Payment deleted successfully.',
                'data': {},
                'status': status.HTTP_200_OK
            }, status=status.HTTP_200_OK)
    except Payment.DoesNotExist:
        return Response({
                'message': 'Payment not found.',
                'status': status.HTTP_404_NOT_FOUND
            }, status=status.HTTP_404_NOT_FOUND)
    

def getPayments():
    payments = Payment.objects.all()
    serializer = PaymentSerializer(payments, many=True)
    return Response({
            'message': 'Payments fetched successfully.',
            'data': serializer.data,
            'status': status.HTTP_200_OK
        }, status=status.HTTP_200_OK)


def createPayment(data):
    serializer = PaymentSerializer(data=data)
    if serializer.is_valid():
        serializer.save()
        return Response({
                'message': 'Payment created successfully.',
                'data': serializer.data,
                'status': status.HTTP_201_CREATED
            }, status=status.HTTP_201_CREATED)
    return Response({
                'message': 'Error while creating Payment.',
                'data': serializer.errors,
                'status': status.HTTP_400_BAD_REQUEST
            }, status=status.HTTP_400_BAD_REQUEST)
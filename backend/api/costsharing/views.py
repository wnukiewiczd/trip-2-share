from rest_framework.decorators import api_view
from rest_framework.response import Response
from .payments_methods import getPayment, updatePayment, deletePayment, getPayments, createPayment
from .splits_methods import getSplit, updateSplit, deleteSplit, getSplits, createSplit


@api_view(['GET', 'PUT', 'DELETE'])
def payment(request, payment_id):
    if request.method == 'GET':
        return(getPayment(payment_id))

    if request.method == 'PUT':
        return(updatePayment(payment_id, request.data))

    if request.method == 'DELETE':
        return(deletePayment(payment_id))

@api_view(['POST', 'GET'])
def payments(request):
    if request.method == 'POST':
        return(createPayment(request.data))

    if request.method == 'GET':
        return(getPayments())


@api_view(['GET', 'PUT', 'DELETE'])
def split(request, split_id):
    if request.method == 'GET':
        return(getSplit(split_id))

    if request.method == 'PUT':
        return(updateSplit(split_id, request.data))

    if request.method == 'DELETE':
        return(deleteSplit(split_id))

@api_view(['POST', 'GET'])
def splits(request):
    if request.method == 'POST':
        return(createSplit(request.data))

    if request.method == 'GET':
        return(getSplits())
import uuid
from decimal import Decimal
from typing import Dict, List
from collections import defaultdict
from backend.models import Payment, PaymentCalculation, Activity, Member, Receipt
from rest_framework.response import Response
from rest_framework import status
from .serializers import PaymentSerializer

def checkAndUpdateActivityStatus(activity_id: str) -> None:
    try:
        activity = Activity.objects.get(id=activity_id)
        payments = Payment.objects.filter(activity_id=activity_id)
        
        if not payments.exists():
            if activity.status != 'unsettled':
                activity.status = 'unsettled'
                activity.save()
            return
        
        all_completed = all(payment.completed for payment in payments)
        
        new_status = 'settled' if all_completed else 'unsettled'
        if activity.status != new_status:
            activity.status = new_status
            activity.save()
            
    except Activity.DoesNotExist:
        pass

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
        
        checkAndUpdateActivityStatus(str(payment.activity.id))
        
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
        activity_id = str(payment.activity.id)
        payment.delete()
        
        checkAndUpdateActivityStatus(activity_id)
        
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
    

def getPayments(request):
    try:
        activity_id = request.query_params.get('activity_id', None)
        if activity_id:
            payments = Payment.objects.filter(activity_id=activity_id).order_by('-payer')
        else:
            payments = Payment.objects.all().order_by('-activity_id')

        serializer = PaymentSerializer(payments, many=True)
        return Response({
                'message': 'Payments fetched successfully.',
                'data': serializer.data,
                'status': status.HTTP_200_OK
            }, status=status.HTTP_200_OK)
    except Exception as e:
        return Response({
                'message': 'Error while fetching Payments.',
                'data': e,
                'status': status.HTTP_400_BAD_REQUEST
            }, status=status.HTTP_400_BAD_REQUEST)


def createPayment(data):
    serializer = PaymentSerializer(data=data)
    if serializer.is_valid():
        payment = serializer.save()
        
        checkAndUpdateActivityStatus(str(payment.activity.id))
        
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


def updateSuggestedPayments(activity_id: str) -> None:
    completed_payments_exist = Payment.objects.filter(
        activity_id=activity_id,
        completed=True
    ).exists()

    if completed_payments_exist:
        return

    receipts = Receipt.objects.filter(activity_id=activity_id)

    if not receipts.exists():
        Payment.objects.filter(
            activity_id=activity_id,
            completed=False
        ).delete()
        return

    undivided_receipts_exist = receipts.filter(is_divided=False).exists()

    if undivided_receipts_exist:
        return

    Payment.objects.filter(
        activity_id=activity_id,
        completed=False
    ).delete()

    calculations = PaymentCalculation.objects.filter(
        activity_id=activity_id
    ).select_related('member')

    member_balances: Dict[str, Decimal] = defaultdict(lambda: Decimal('0'))

    for calc in calculations:
        member_id = calc.member.id
        member_balances[member_id] += calc.balance

    EPSILON = Decimal('0.05')
    member_balances_filtered = {}

    for member_id, balance in member_balances.items():
        balance_rounded = balance.quantize(Decimal('0.01'))
        if abs(balance_rounded) >= EPSILON:
            member_balances_filtered[member_id] = balance_rounded

    if not member_balances_filtered:
        return

    debtors: Dict[str, Decimal] = {}
    creditors: Dict[str, Decimal] = {}

    for member_id, balance in member_balances_filtered.items():
        if balance < 0:
            debtors[member_id] = balance
        elif balance > 0:
            creditors[member_id] = balance

    payments_to_create = []

    try:
        activity = Activity.objects.get(id=activity_id)
    except Activity.DoesNotExist:
        raise ValueError(f"Activity with id {activity_id} does not exist")

    while debtors and creditors:
        debtor_id = min(debtors.keys(), key=lambda k: debtors[k])
        debtor_balance = debtors[debtor_id]

        creditor_id = max(creditors.keys(), key=lambda k: creditors[k])
        creditor_balance = creditors[creditor_id]

        amount = min(abs(debtor_balance), creditor_balance)
        amount = amount.quantize(Decimal('0.01'))

        try:
            payer_member = Member.objects.get(id=debtor_id)
            receiver_member = Member.objects.get(id=creditor_id)
        except Member.DoesNotExist:
            break

        payment = Payment(
            id=str(uuid.uuid4()),
            activity=activity,
            payer=payer_member,
            receiver=receiver_member,
            amount=amount,
            completed=False
        )
        payments_to_create.append(payment)

        debtors[debtor_id] += amount
        creditors[creditor_id] -= amount

        if abs(debtors[debtor_id]) < EPSILON:
            del debtors[debtor_id]

        if creditors[creditor_id] < EPSILON:
            del creditors[creditor_id]

    if payments_to_create:
        Payment.objects.bulk_create(payments_to_create)
    
    checkAndUpdateActivityStatus(activity_id)#


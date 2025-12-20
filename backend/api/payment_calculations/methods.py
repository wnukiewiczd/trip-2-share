import uuid
from decimal import Decimal
from typing import Dict, Set
from collections import defaultdict

from backend.models import Receipt, Split, ReceiptPayer, Member, PaymentCalculation

from api.payments.methods import updateSuggestedPayments


def recalculatePaymentCalculationsForReceipt(receipt_id: str) -> None:
    try:
        receipt = Receipt.objects.get(id=receipt_id)
    except Receipt.DoesNotExist:
        raise ValueError(f"Receipt with id {receipt_id} does not exist")

    PaymentCalculation.objects.filter(receipt=receipt).delete()

    splits = Split.objects.filter(receipt=receipt).select_related('member')
    payers = ReceiptPayer.objects.filter(receipt=receipt).select_related('payer')

    product_map = {}
    if receipt.products:
        for product in receipt.products:
            product_id = str(product.get('id'))
            product_total = Decimal(str(product.get('total', 0)))
            product_map[product_id] = product_total

    member_ids: Set[str] = set()
    for split in splits:
        member_ids.add(split.member.id)

    for payer_record in payers:
        if payer_record.amount > 0:
            member_ids.add(payer_record.payer.id)

    if not member_ids:
        return

    should_pay_by_member: Dict[str, Decimal] = defaultdict(lambda: Decimal('0'))

    for split in splits:
        member_id = split.member.id
        coverage = Decimal(str(split.coverage_percentage))

        if split.product_id:
            product_total = product_map.get(str(split.product_id), Decimal('0'))
            contribution = product_total * coverage
        else:
            contribution = receipt.total * coverage

        should_pay_by_member[member_id] += contribution

    for member_id in should_pay_by_member:
        should_pay_by_member[member_id] = should_pay_by_member[member_id].quantize(
            Decimal('0.01')
        )

    paid_by_member: Dict[str, Decimal] = defaultdict(lambda: Decimal('0'))

    for payer_record in payers:
        member_id = payer_record.payer.id
        amount = Decimal(str(payer_record.amount))
        paid_by_member[member_id] += amount

    for member_id in paid_by_member:
        paid_by_member[member_id] = paid_by_member[member_id].quantize(
            Decimal('0.01')
        )

    calculations_to_create = []

    for member_id in member_ids:
        try:
            member = Member.objects.get(id=member_id)
        except Member.DoesNotExist:
            continue

        should_pay = should_pay_by_member.get(member_id, Decimal('0'))
        paid = paid_by_member.get(member_id, Decimal('0'))
        balance = (paid - should_pay).quantize(Decimal('0.01'))

        calculation = PaymentCalculation(
            id=str(uuid.uuid4()),
            receipt=receipt,
            activity=receipt.activity,
            member=member,
            should_pay=should_pay,
            paid=paid,
            balance=balance,
        )
        calculations_to_create.append(calculation)

    if calculations_to_create:
        PaymentCalculation.objects.bulk_create(calculations_to_create)

    receipt = Receipt.objects.get(id=receipt_id)
    updateSuggestedPayments(receipt.activity_id)

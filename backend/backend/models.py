import uuid
from django.db import models

class Member(models.Model):
    id = models.CharField(primary_key=True, default=uuid.uuid4, editable=False, max_length=36)
    name = models.CharField(max_length=100)

    class Meta:
        db_table = 'members'


class Activity(models.Model):
    id = models.CharField(primary_key=True, default=uuid.uuid4, editable=False, max_length=36)
    title = models.CharField(max_length=200)
    date = models.DateTimeField(null=True, blank=True)
    status = models.CharField(max_length=100)
    members = models.ManyToManyField(Member, through='ActivityMember')

    class Meta:
        db_table = 'activities'
        

class ActivityMember(models.Model):
    id = models.CharField(primary_key=True, default=uuid.uuid4, editable=False, max_length=36)
    member = models.ForeignKey(Member, on_delete=models.CASCADE)
    activity = models.ForeignKey(Activity, on_delete=models.CASCADE)

    class Meta:
        db_table = 'activities_members'
        

class Receipt(models.Model):
    id = models.CharField(primary_key=True, default=uuid.uuid4, editable=False, max_length=36)
    activity = models.ForeignKey(Activity, on_delete=models.CASCADE)
    uploader = models.ForeignKey(
        Member,
        on_delete=models.CASCADE,
        related_name='uploaded_receipts',
        null=True,
        blank=True
    )
    title = models.CharField(max_length=100, default="No name")
    business_name = models.CharField(max_length=100, null=True, blank=True)
    date = models.DateTimeField(null=True, blank=True)
    total = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    products = models.JSONField(default=list)
    is_divided = models.BooleanField(default=False)

    class Meta:
        db_table = 'receipts'


class Users(models.Model):
    id = models.CharField(primary_key=True, default=uuid.uuid4, editable=False, max_length=36)
    email = models.EmailField(unique=True)
    firebase_uid = models.CharField(max_length=100, unique=True)
    verified = models.BooleanField(default=False)
    name = models.CharField(max_length=100, null=True, blank=True)

    class Meta:
        db_table = 'users'


class Payment(models.Model):
    id = models.CharField(primary_key=True, default=uuid.uuid4, editable=False, max_length=36)
    activity = models.ForeignKey('Activity', on_delete=models.CASCADE)
    payer = models.ForeignKey('Member', on_delete=models.CASCADE, related_name='payments_made')
    receiver = models.ForeignKey('Member', on_delete=models.CASCADE, related_name='payments_received')
    amount = models.DecimalField(max_digits=12, decimal_places=2)
    completed = models.BooleanField(default=False)

    class Meta:
        db_table = 'payments'


class Split(models.Model):
    id = models.CharField(primary_key=True, default=uuid.uuid4, editable=False, max_length=36)
    receipt = models.ForeignKey('Receipt', on_delete=models.CASCADE)
    product_id = models.CharField(max_length=191, null=True, blank=True)
    member = models.ForeignKey('Member', on_delete=models.CASCADE)
    allocated_quantity = models.DecimalField(max_digits=10, decimal_places=2, null=True, blank=True)
    coverage_percentage = models.DecimalField(max_digits=5, decimal_places=2, default=0)
    split_method = models.CharField(max_length=10, default='percentage')

    class Meta:
        db_table = 'splits'


class ReceiptPayer(models.Model):
    id = models.CharField(primary_key=True, default=uuid.uuid4, editable=False, max_length=36)
    receipt = models.ForeignKey('Receipt', on_delete=models.CASCADE, related_name='payers')
    payer = models.ForeignKey('Member', on_delete=models.CASCADE)
    amount = models.DecimalField(max_digits=10, decimal_places=2)

    class Meta:
        db_table = 'receipts_payers'


class ActivityUser(models.Model):
    id = models.CharField(primary_key=True, default=uuid.uuid4, editable=False, max_length=36)
    activity = models.ForeignKey('Activity', on_delete=models.CASCADE)
    user = models.ForeignKey('Users', on_delete=models.CASCADE)

    class Meta:
        db_table = 'activities_users'


class PaymentCalculation(models.Model):
    id = models.CharField(primary_key=True, default=uuid.uuid4, editable=False, max_length=36)
    receipt = models.ForeignKey('Receipt', on_delete=models.CASCADE)
    member = models.ForeignKey('Member', on_delete=models.CASCADE)
    activity = models.ForeignKey('Activity', on_delete=models.CASCADE)
    should_pay = models.DecimalField(max_digits=10, decimal_places=2)
    paid = models.DecimalField(max_digits=10, decimal_places=2)
    balance = models.DecimalField(max_digits=10, decimal_places=2)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'payment_calculations'

import uuid
from django.db import models

class Member(models.Model):
    id = models.CharField(primary_key=True, default=uuid.uuid4, editable=False, max_length=36)
    first_name = models.CharField(max_length=100, null=True)
    last_name = models.CharField(max_length=100, null=True)
    nickname = models.CharField(max_length=100)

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
    payer = models.ForeignKey(
        Member,
        on_delete=models.CASCADE,
        related_name='paid_receipts',
        null=True,
        blank=True
    )
    title = models.CharField(max_length=100, default="No name")
    business_name = models.CharField(max_length=100, null=True, blank=True)
    date = models.DateTimeField(null=True, blank=True)
    total = models.FloatField(null=True) 
    products = models.JSONField(default=list)

    class Meta:
        db_table = 'receipts'


class Users(models.Model):
    id = models.CharField(primary_key=True, default=uuid.uuid4, editable=False, max_length=36)
    email = models.EmailField(unique=True)
    firebase_uid = models.CharField(max_length=100, unique=True)
    member = models.ForeignKey(
        Member,
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        db_column='member_id',
        related_name='users'
    )

    class Meta:
        db_table = 'users'
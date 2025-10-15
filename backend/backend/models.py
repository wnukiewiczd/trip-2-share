import uuid
from django.db import models

class Member(models.Model):
    id = models.CharField(primary_key=True, default=uuid.uuid4, editable=False, max_length=36)
    first_name = models.CharField(max_length=100)
    last_name = models.CharField(max_length=100)
    nickname = models.CharField(max_length=100, unique=True)

    class Meta:
        db_table = 'members'

class Activity(models.Model):
    id = models.CharField(primary_key=True, default=uuid.uuid4, editable=False, max_length=36)
    title = models.CharField(max_length=200)
    type = models.CharField(max_length=100)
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
    member = models.ForeignKey(Member, on_delete=models.CASCADE)
    data = models.JSONField()

    class Meta:
        db_table = 'receipts'
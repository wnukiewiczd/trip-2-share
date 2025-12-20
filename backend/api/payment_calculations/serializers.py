from rest_framework import serializers
from backend.models import PaymentCalculation

class PaymentCalculationSerializer(serializers.ModelSerializer):
    member_id = serializers.CharField(source='member.id', read_only=True)
    receipt_id = serializers.CharField(source='receipt.id', read_only=True)
    activity_id = serializers.CharField(source='activity.id', read_only=True)
    member_nickname = serializers.CharField(source='member.nickname', read_only=True)

    class Meta:
        model = PaymentCalculation
        fields = [
            'id',
            'member_id',
            'member_nickname',
            'receipt_id',
            'activity_id',
            'should_pay',
            'paid',
            'balance',
            'created_at',
        ]
        read_only_fields = fields

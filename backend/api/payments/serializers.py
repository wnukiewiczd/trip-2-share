from rest_framework import serializers
from backend.models import Payment

class PaymentSerializer(serializers.ModelSerializer):
    class Meta:
        model = Payment
        fields = '__all__'

    def validate(self, attrs):
        if attrs.get('payer') == attrs.get('receiver'):
            raise serializers.ValidationError('Payer cannot equal receiver.')
        if attrs.get('amount') is not None and attrs['amount'] <= 0:
            raise serializers.ValidationError('Amount must be > 0.')
        return attrs
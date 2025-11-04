from rest_framework import serializers
from backend.models import Receipt  # upewnij się, że model jest w app 'backend'


class ReceiptImageSerializer(serializers.Serializer):
    receipt_image = serializers.ImageField()


class ReceiptSerializer(serializers.ModelSerializer):
    class Meta:
        model = Receipt
        fields = '__all__'
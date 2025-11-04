from rest_framework import serializers
from backend.models import Receipt


class ReceiptImageSerializer(serializers.Serializer):
    receipt_image = serializers.ImageField()


class ReceiptSerializer(serializers.ModelSerializer):
    class Meta:
        model = Receipt
        fields = '__all__'
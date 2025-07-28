from rest_framework import serializers

class ReceiptImageSerializer(serializers.Serializer):
    receipt_image = serializers.ImageField()

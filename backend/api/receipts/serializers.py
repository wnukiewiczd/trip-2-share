from rest_framework import serializers
from backend.models import Receipt, Activity, Member


class ReceiptImageSerializer(serializers.Serializer):
    receipt_image = serializers.ImageField()


class ReceiptSerializer(serializers.ModelSerializer):
    activity_id = serializers.PrimaryKeyRelatedField(
        source='activity',
        queryset=Activity.objects.all()
    )
    uploader_id = serializers.PrimaryKeyRelatedField(
        source='uploader',
        queryset=Member.objects.all(),
        allow_null=True,
        required=False
    )
    payer_id = serializers.PrimaryKeyRelatedField(
        source='payer',
        queryset=Member.objects.all(),
        allow_null=True,
        required=False
    )
    class Meta:
        model = Receipt
        fields = [
            'id',
            'title',
            'business_name',
            'date',
            'total',
            'products',
            'activity_id',
            'uploader_id',
            'payer_id',
            'is_divided',
        ]
        read_only_fields = ("id",)
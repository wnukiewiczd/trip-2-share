from api.members.serializers import MemberSerializer
from rest_framework import serializers
from backend.models import Receipt, Activity, Member, ReceiptPayer
from api.payment_calculations.methods import recalculatePaymentCalculationsForReceipt

class ReceiptImageSerializer(serializers.Serializer):
    receipt_image = serializers.ImageField()

class PayerInputSerializer(serializers.Serializer):
    id = serializers.CharField(required=True)
    amount = serializers.DecimalField(max_digits=10, decimal_places=2, required=True)


class ReceiptPayerSerializer(serializers.ModelSerializer):
    class Meta:
        model = ReceiptPayer
        fields = [
            'id',
            'receipt',
            'payer',
            'amount',
        ]
        read_only_fields = ("id",)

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

    payers = serializers.ListField(
        child=PayerInputSerializer(),
        required=False,
        write_only=True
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
            'payers',
            'is_divided',
        ]
        read_only_fields = ("id",)

    def to_representation(self, instance):
        representation = super().to_representation(instance)
        receipt_payers = ReceiptPayer.objects.filter(receipt=instance).all()
        representation['payers'] = ReceiptPayerSerializer(receipt_payers, many=True).data
        return representation
    
    def create(self, validated_data):
        payers_data = validated_data.pop("payers", [])
        receipt = Receipt.objects.create(**validated_data)
        
        for payer_item in payers_data:
            ReceiptPayer.objects.create(
                receipt=receipt, 
                payer_id=payer_item.get('id'),
                amount=payer_item.get('amount')
            )
        return receipt

    def update(self, instance, validated_data):
        payers_data = validated_data.pop("payers", None)

        for attr, val in validated_data.items():
            setattr(instance, attr, val)
        instance.save()

        if payers_data is not None:
            ReceiptPayer.objects.filter(receipt=instance).delete()
            for payer_item in payers_data:
                ReceiptPayer.objects.create(
                    receipt=instance, 
                    payer_id=payer_item.get('id'),
                    amount=payer_item.get('amount')
                )
            try:
                recalculatePaymentCalculationsForReceipt(instance.id)
            except Exception as calc_error:
                print(f"Warning: Failed to recalculate payment calculations: {calc_error}")

        return instance
from rest_framework import serializers
from backend.models import Split

class SplitSerializer(serializers.ModelSerializer):
    class Meta:
        model = Split
        fields = '__all__'

    def validate_quantity(self, value):
        if value <= 0:
            raise serializers.ValidationError('Quantity must be > 0.')
        return value
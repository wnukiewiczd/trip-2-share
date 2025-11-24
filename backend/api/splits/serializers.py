from decimal import Decimal, ROUND_HALF_UP

from rest_framework import serializers
from django.db.models import Sum

from backend.models import Receipt, Split, Member

class SplitSerializer(serializers.ModelSerializer):
    receipt_id = serializers.PrimaryKeyRelatedField(
        source='receipt',
        queryset=Receipt.objects.all(),
    )
    
    member_id = serializers.PrimaryKeyRelatedField(
        source='member',
        queryset=Member.objects.all()
    )

    class Meta:
        model = Split
        fields = [
            'id',
            'product_id',
            'member_id',
            'receipt_id',
            'allocated_quantity',
            'coverage_percentage',
            'split_method',
        ]
        read_only_fields = ("id",)

    def validate_allocated_quantity(self, value):
        if value <= 0:
            raise serializers.ValidationError('allocated_quantity must be > 0.')
        return value
    
    def validate_coverage_percentage(self, value):
        if value < 0 or value > 1:
            raise serializers.ValidationError('coverage_percentage must be between 0 and 1.')
        return value

    def validate(self, attrs):
        receipt = attrs.get('receipt') if 'receipt' in attrs else (getattr(self.instance, 'receipt', None) if self.instance is not None else None)
        product_id = attrs.get('product_id') if 'product_id' in attrs else (getattr(self.instance, 'product_id', None) if self.instance is not None else None)
        provided_alloc = 'allocated_quantity' in attrs
        provided_cov = 'coverage_percentage' in attrs

        allocated_quantity = attrs.get('allocated_quantity') if provided_alloc else (getattr(self.instance, 'allocated_quantity', None) if self.instance is not None else None)
        coverage_percentage = attrs.get('coverage_percentage') if provided_cov else (getattr(self.instance, 'coverage_percentage', None) if self.instance is not None else None)

        if provided_alloc and provided_cov:
            raise serializers.ValidationError('Provide either allocated_quantity or coverage_percentage, not both.')
        
        if product_id is None:
            if provided_alloc:
                raise serializers.ValidationError('Without given product_id, allocated_quantity is forbidden.')

            if not provided_cov:
                raise serializers.ValidationError('Without given product_id, coverage_percentage is required.')
        
        if receipt is None:
            raise serializers.ValidationError('receipt is required to insert a Split.')

        if product_id:
            products = receipt.products or []
            product_obj = None
            for p in products:
                if str(p.get('id')) == str(product_id):
                    product_obj = p
                    break

            if not product_obj:
                raise serializers.ValidationError({'product_id': f'Product id {product_id} not found in receipt {receipt.id} products.'})

            prod_quantity = Decimal(str(product_obj.get('quantity')))

            if provided_alloc:
                try:
                    allocated_quantity = Decimal(str(allocated_quantity))
                except Exception:
                    raise serializers.ValidationError({'allocated_quantity': 'Invalid allocated_quantity.'})

                if allocated_quantity < 0 or allocated_quantity > prod_quantity:
                    raise serializers.ValidationError({'allocated_quantity': f'allocated_quantity ({allocated_quantity}) must be between 0 and product quantity ({prod_quantity}).'})

                coverage_percentage = (allocated_quantity / prod_quantity).quantize(Decimal('0.01'), rounding=ROUND_HALF_UP)
                attrs['coverage_percentage'] = coverage_percentage

            elif provided_cov:
                try:
                    coverage_percentage = Decimal(str(coverage_percentage))
                except Exception:
                    raise serializers.ValidationError({'coverage_percentage': 'Invalid coverage_percentage.'})

                if coverage_percentage < 0 or coverage_percentage > 1:
                    raise serializers.ValidationError({'coverage_percentage': 'coverage_percentage must be between 0 and 1.'})

                allocated_quantity = (coverage_percentage * prod_quantity).quantize(Decimal('0.01'), rounding=ROUND_HALF_UP)
                attrs['allocated_quantity'] = allocated_quantity

            else:
                if self.instance is None:
                    raise serializers.ValidationError('Provide either allocated_quantity or coverage_percentage.')

            try:
                allocated_quantity = Decimal(str(allocated_quantity))
            except Exception:
                raise serializers.ValidationError({'allocated_quantity': 'Invalid allocated_quantity.'})

            try:
                coverage_percentage = Decimal(str(coverage_percentage))
            except Exception:
                raise serializers.ValidationError({'coverage_percentage': 'Invalid coverage_percentage.'})

            expected_cov = (allocated_quantity / prod_quantity).quantize(Decimal('0.01'), rounding=ROUND_HALF_UP)
            actual_cov = coverage_percentage.quantize(Decimal('0.01'), rounding=ROUND_HALF_UP)

            if actual_cov != expected_cov:
                raise serializers.ValidationError({'coverage_percentage': f'coverage_percentage ({coverage_percentage}) does not match allocated_quantity/product_quantity ({expected_cov}).'})

            qs = Split.objects.filter(receipt=receipt, product_id=product_id)
            if self.instance is not None:
                qs = qs.exclude(pk=self.instance.pk)

            aggregate = qs.aggregate(total=Sum('allocated_quantity'))
            existing_sum = aggregate.get('total') or Decimal('0')
            try:
                existing_sum = Decimal(str(existing_sum))
            except Exception:
                existing_sum = Decimal('0')

            total_after = (existing_sum + allocated_quantity).quantize(Decimal('0.01'), rounding=ROUND_HALF_UP)
            prod_q_q = prod_quantity.quantize(Decimal('0.01'), rounding=ROUND_HALF_UP)

            if total_after > prod_q_q:
                raise serializers.ValidationError({'allocated_quantity': f'Sum of allocated quantities for product {product_id} in receipt {receipt.id} would exceed product quantity {prod_q_q}. Current sum (excluding this) = {existing_sum}, after this change = {total_after}.'})

        return attrs
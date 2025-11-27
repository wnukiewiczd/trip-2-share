from backend.models import Split
from rest_framework.response import Response
from rest_framework import status
from .serializers import SplitSerializer

def getSplit(split_id):
    try:
        split = Split.objects.get(id=split_id)
        serializer = SplitSerializer(split)
        return Response({
                'message': 'Split fetched successfully.',
                'data': serializer.data,
                'status': status.HTTP_200_OK
            }, status=status.HTTP_200_OK)
    except Split.DoesNotExist:
        return Response({
                'message': 'Split not found.',
                'status': status.HTTP_404_NOT_FOUND
            }, status=status.HTTP_404_NOT_FOUND)

def getSplits(request):
    try:
        receipt_id = request.query_params.get('receipt_id', None)
        if receipt_id:
            splits = Split.objects.filter(receipt_id=receipt_id).order_by('-product_id')
        else:
            splits = Split.objects.all().order_by('-receipt_id')

        serializer = SplitSerializer(splits, many=True)
        return Response({
                'message': 'Splits fetched successfully.',
                'data': serializer.data,
                'status': status.HTTP_200_OK
            }, status=status.HTTP_200_OK)
    except Exception as e:
        return Response({
                'message': 'Error while fetching Splits.',
                'data': e,
                'status': status.HTTP_400_BAD_REQUEST
            }, status=status.HTTP_400_BAD_REQUEST) 

def deleteReceiptSplit(receipt_id):
    try:
        splits = Split.objects.filter(receipt_id=receipt_id)
        splits.delete()
        return Response({
                'message': 'Splits deleted successfully.',
                'status': status.HTTP_204_NO_CONTENT
            }, status=status.HTTP_204_NO_CONTENT)
    except Split.DoesNotExist:
        return Response({
                'message': 'Splits for that receipt are not found.',
                'status': status.HTTP_404_NOT_FOUND
            }, status=status.HTTP_404_NOT_FOUND)


def deleteReceiptSplitByProduct(receipt_id, product_id):
    try:
        splits = Split.objects.filter(receipt_id=receipt_id, product_id=product_id)
        
        if not splits.exists():
            return Response({
                'message': f'Splits for product {product_id} in receipt {receipt_id} not found.',
                'status': 404
            }, status=status.HTTP_404_NOT_FOUND)
        
        splits.delete()
        return Response({
            'message': 'Split deleted successfully.',
            'status': status.HTTP_204_NO_CONTENT
        }, status=status.HTTP_204_NO_CONTENT)
    
    except Exception as e:
        return Response({
            'message': 'Error while deleting Split.',
            'data': str(e),
            'status': status.HTTP_400_BAD_REQUEST
        }, status=status.HTTP_400_BAD_REQUEST)

    
def upsertSplits(data):
    receipt_id = data.get('receipt_id', None)

    if not receipt_id:
        return Response({
                'message': 'receipt_id is required to upsert a Split.',
                'status': status.HTTP_400_BAD_REQUEST
            }, status=status.HTTP_400_BAD_REQUEST)
    
    members_split_data = data.get('members_split_data', None)

    if not members_split_data or not isinstance(members_split_data, list) or len(members_split_data) == 0:
        return Response({
                'message': 'members_split_data (non-empty list) is required to upsert a Split.',
                'status': status.HTTP_400_BAD_REQUEST
            }, status=status.HTTP_400_BAD_REQUEST)

    if product_id := data.get('product_id', None):
        splits = Split.objects.filter(receipt_id=receipt_id, product_id=product_id)
    else:
        splits = Split.objects.filter(receipt_id=receipt_id)

    if splits.exists():
        splits.delete()

    
    split_data = members_split_data.copy()

    for record in split_data:
        record['receipt_id'] = receipt_id
        if product_id:
            record['product_id'] = product_id
        if split_method := data.get('split_method', None):
            record['split_method'] = split_method

    serializer = SplitSerializer(data=split_data, many=True)
    if serializer.is_valid():
        serializer.save()
        return Response({
                'message': 'Split created successfully.',
                'data': serializer.data,
                'status': status.HTTP_201_CREATED
            }, status=status.HTTP_201_CREATED)
    return Response({
                'message': 'Error while creating a Split.',
                'data': serializer.errors,
                'status': status.HTTP_400_BAD_REQUEST
            }, status=status.HTTP_400_BAD_REQUEST)
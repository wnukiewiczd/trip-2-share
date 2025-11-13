from backend.models import Split
from rest_framework.response import Response
from django.views.decorators.csrf import csrf_exempt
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


def updateSplit(split_id, data):
    try:
        split = Split.objects.get(id=split_id)
    except Split.DoesNotExist:
        return Response({
                'message': 'Split not found.',
                'status': status.HTTP_404_NOT_FOUND
            }, status=status.HTTP_404_NOT_FOUND)

    serializer = SplitSerializer(split, data=data, partial=True)
    if serializer.is_valid():
        serializer.save()
        return Response({
                'message': 'Split updated successfully.',
                'data': serializer.data,
                'status': status.HTTP_200_OK
            }, status=status.HTTP_200_OK)
    return Response({
                'message': 'Error while updating Split.',
                'data': serializer.errors,
                'status': status.HTTP_400_BAD_REQUEST
            }, status=status.HTTP_400_BAD_REQUEST)


def deleteSplit(split_id):
    try:
        split = Split.objects.get(id=split_id)
        split.delete()
        return Response({
                'message': 'Split deleted successfully.',
                'status': status.HTTP_204_NO_CONTENT
            }, status=status.HTTP_204_NO_CONTENT)
    except Split.DoesNotExist:
        return Response({
                'message': 'Split not found.',
                'status': status.HTTP_404_NOT_FOUND
            }, status=status.HTTP_404_NOT_FOUND)
    

def createSplit(data):
    serializer = SplitSerializer(data=data)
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

def getSplits():
    splits = Split.objects.all()
    serializer = SplitSerializer(splits, many=True)
    return Response({
            'message': 'Splits fetched successfully.',
            'data': serializer.data,
            'status': status.HTTP_200_OK
        }, status=status.HTTP_200_OK)
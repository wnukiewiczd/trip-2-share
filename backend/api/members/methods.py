from backend.models import Member
from rest_framework.response import Response
from django.views.decorators.csrf import csrf_exempt
from rest_framework import status
from .serializers import MemberSerializer


def getMembers():
    member = Member.objects.all()
    serializer = MemberSerializer(member, many=True)
    return Response({
                'message': 'Members fetched successfully.',
                'data': serializer.data,
                'status': status.HTTP_200_OK
            }, status=status.HTTP_200_OK)


def getMember(member_id):
    try:
        member = Member.objects.get(id=member_id)
        serializer = MemberSerializer(member)
        return Response({
                'message': 'Member fetched successfully.',
                'data': serializer.data,
                'status': status.HTTP_200_OK
            }, status=status.HTTP_200_OK)
    except Member.DoesNotExist:
        return Response({
                'message': 'Member not found.',
                'data': {},
                'status': status.HTTP_404_NOT_FOUND
            }, status=status.HTTP_404_NOT_FOUND)
    

def createMember(data):
    serializer = MemberSerializer(data=data)
    if serializer.is_valid():
        serializer.save()
        return Response({
                'message': 'Member created successfully.',
                'data': serializer.data,
                'status': status.HTTP_201_CREATED
            }, status=status.HTTP_201_CREATED)
    return Response({
                'message': 'Error while creating a Member.',
                'data': serializer.errors,
                'status': status.HTTP_400_BAD_REQUEST
            }, status=status.HTTP_400_BAD_REQUEST) 


def updateMember(member_id, data):
    try:
        member = Member.objects.get(id=member_id)
    except Member.DoesNotExist:
        return Response({
                'message': 'Member not found.',
                'data': {},
                'status': status.HTTP_404_NOT_FOUND
            }, status=status.HTTP_404_NOT_FOUND)
    
    serializer = MemberSerializer(member, data=data, partial=False)
    if serializer.is_valid():
        serializer.save()
        return Response({
                'message': 'Member updated successfully.',
                'data': serializer.data,
                'status': status.HTTP_200_OK
            }, status=status.HTTP_200_OK)
    return Response({
                'message': 'Error while updating a Member.',
                'data': serializer.errors,
                'status': status.HTTP_400_BAD_REQUEST
            }, status=status.HTTP_400_BAD_REQUEST) 


def deleteMember(member_id):
    try:
        member = Member.objects.get(id=member_id)
        member.delete()
        return Response({
                'message': 'Member deleted successfully.',
                'data': {},
                'status': status.HTTP_204_NO_CONTENT
            }, status=status.HTTP_204_NO_CONTENT)
    except Member.DoesNotExist:
        return Response({
                'message': 'Member not found.',
                'data': {},
                'status': status.HTTP_404_NOT_FOUND
            }, status=status.HTTP_404_NOT_FOUND)

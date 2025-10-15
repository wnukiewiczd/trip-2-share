from backend.models import Member
from rest_framework.response import Response
from django.views.decorators.csrf import csrf_exempt
from rest_framework import status
from .serializers import MemberSerializer


def getMembers():
    member = Member.objects.all()
    serializer = MemberSerializer(member, many=True)
    return Response(serializer.data)


def getMember(member_id):
    try:
        member = Member.objects.get(id=member_id)
        serializer = MemberSerializer(member)
        return Response(serializer.data)
    except Member.DoesNotExist:
        return Response({'detail': 'Member not found.'}, status=status.HTTP_404_NOT_FOUND)
    

@csrf_exempt     #to pozwala tworzyc/usuwac bez tokena
def createMember(data):
    serializer = MemberSerializer(data=data)
    if serializer.is_valid():
        serializer.save()
        return Response(serializer.data, status=status.HTTP_201_CREATED)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@csrf_exempt
def updateMember(member_id, data):
    try:
        member = Member.objects.get(id=member_id)
    except Member.DoesNotExist:
        return Response({'detail': 'Member not found.'}, status=status.HTTP_404_NOT_FOUND)
    
    serializer = MemberSerializer(member, data=data, partial=False)
    if serializer.is_valid():
        serializer.save()
        return Response(serializer.data)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@csrf_exempt
def deleteMember(member_id):
    try:
        member = Member.objects.get(id=member_id)
        member.delete()
        return Response({'message': 'Member deleted'}, status=status.HTTP_204_NO_CONTENT)
    except Member.DoesNotExist:
        return Response({'detail': 'Member not found.'}, status=status.HTTP_404_NOT_FOUND)

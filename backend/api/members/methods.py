from backend.models import Member, Activity, ReceiptPayer, Split, Receipt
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


def checkMemberCanBeDeleted(member_id, activity_id):
    try:
        member = Member.objects.get(id=member_id)
        activity = Activity.objects.get(id=activity_id)
    except (Member.DoesNotExist, Activity.DoesNotExist):
        return {'can_delete': False, 'reason': 'not_found'}
    
    activity_member_count = activity.members.count()
    if activity_member_count <= 1:
        return {'can_delete': False, 'reason': 'last_member'}
    
    receipts = Receipt.objects.filter(activity=activity)
    is_payer = ReceiptPayer.objects.filter(
        payer=member,
        receipt__in=receipts
    ).exists()
    
    if is_payer:
        return {'can_delete': False, 'reason': 'is_payer'}
    
    is_in_splits = Split.objects.filter(
        member=member,
        receipt__in=receipts
    ).exists()
    
    if is_in_splits:
        return {'can_delete': False, 'reason': 'in_splits'}
    
    return {'can_delete': True, 'reason': None}


def deleteMember(member_id):
    try:
        member = Member.objects.get(id=member_id)
        member.delete()
        return Response({
                'message': 'Member deleted successfully.',
                'data': {},
                'status': status.HTTP_200_OK
            }, status=status.HTTP_200_OK)
    except Member.DoesNotExist:
        return Response({
                'message': 'Member not found.',
                'data': {},
                'status': status.HTTP_404_NOT_FOUND
            }, status=status.HTTP_404_NOT_FOUND)

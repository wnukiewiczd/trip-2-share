from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from rest_framework import status
from django.http import JsonResponse
from backend.models import Member
from .serializers import MemberSerializer
import json


from .methods import getMember, getMembers, createMember, updateMember, deleteMember, checkMemberCanBeDeleted

@api_view(['GET', 'POST'])
@permission_classes([IsAuthenticated])                                      
def members(request):
    if request.method == 'GET':
        return getMembers()
    
    if request.method == 'POST':
        return createMember(request.data)



@api_view(['GET','PUT','DELETE'])                             
@permission_classes([IsAuthenticated])                           
def member(request, member_id):
    if request.method == 'GET':
        return getMember(member_id)

    if request.method == 'PUT':
        return updateMember(member_id, request.data)

    if request.method == 'DELETE':
        return deleteMember(member_id)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def check_member_can_delete(request, member_id, activity_id):
    result = checkMemberCanBeDeleted(member_id, activity_id)
    return Response({
        'message': 'Member deletion check completed.',
        'data': result,
        'status': status.HTTP_200_OK
    }, status=status.HTTP_200_OK)
        
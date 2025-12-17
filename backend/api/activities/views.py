from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework.response import Response
from rest_framework import status
from .methods import getActivities, createActivity, getActivity, deleteActivity, updateActivity, performActivityJoin
from api.methods import demandAuthentication

@api_view(['GET', 'POST'])
def activities(request):
    if request.method == 'GET':
        return getActivities(request.user)

    elif request.method == 'POST':
        if request.user and request.user.is_authenticated:
            return createActivity(request.data, request.user)
        else:
            return Response({
                "message": "Authentication credentials were not provided.",
                "data": {},
                "status": status.HTTP_401_UNAUTHORIZED
            }, status=status.HTTP_401_UNAUTHORIZED)


@api_view(['GET', 'PUT', 'DELETE'])
@permission_classes([AllowAny])
def activity(request, activity_id):
    if request.method == 'GET':
        return getActivity(activity_id)
    
    if request.method in ['PUT', 'DELETE']:
        auth_response = demandAuthentication(request)
        if auth_response:
            return auth_response
    
    if request.method == 'PUT':
        return updateActivity(activity_id, request.data)

    elif request.method == 'DELETE':
        return deleteActivity(activity_id)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def activityJoin(request):
    return performActivityJoin(request.data, request.user)
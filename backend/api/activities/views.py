from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from .methods import getActivities, createActivity, getActivity, deleteActivity, updateActivity, joinActivity

@api_view(['GET', 'POST'])
@permission_classes([IsAuthenticated])
def activities(request):
    if request.method == 'GET':
        return getActivities()

    elif request.method == 'POST':
        return createActivity(request.data)
    

@api_view(['GET', 'PUT', 'DELETE'])
@permission_classes([IsAuthenticated])
def activity(request, activity_id):
    if request.method == 'GET':
        return getActivity(activity_id)
    
    elif request.method == 'PUT':
        return updateActivity(activity_id, request.data)

    elif request.method == 'DELETE':
        return deleteActivity(activity_id)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def join_activity(request):
    return joinActivity(request)
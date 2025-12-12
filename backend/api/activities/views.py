from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated, AllowAny
from .methods import getActivities, createActivity, getActivity, deleteActivity, updateActivity
from api.methods import demandAuthentication

@api_view(['GET', 'POST'])
@permission_classes([IsAuthenticated])
def activities(request):
    if request.method == 'GET':
        return getActivities()

    elif request.method == 'POST':
        return createActivity(request.data)
    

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



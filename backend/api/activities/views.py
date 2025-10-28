from rest_framework.decorators import api_view
from .methods import getActivities, createActivity, getActivity, deleteActivity, updateActivity


@api_view(['GET', 'POST'])
def activities(request):
    if request.method == 'GET':
        return getActivities()

    elif request.method == 'POST':
        return createActivity(request.data)
    

@api_view(['GET', 'PUT', 'DELETE'])
def activity(request, activity_id):
    if request.method == 'GET':
        return getActivity(activity_id)
    
    elif request.method == 'PUT':
        return updateActivity(activity_id, request.data)

    elif request.method == 'DELETE':
        return deleteActivity(activity_id)



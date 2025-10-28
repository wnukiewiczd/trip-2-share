from backend.models import Activity
from rest_framework.response import Response
from django.views.decorators.csrf import csrf_exempt
from rest_framework import status
from .serializers import ActivitySerializer


def createActivity(data):
    payload = data.copy()
    payload["status"] = payload.get("status") or "unsettled"

    serializer = ActivitySerializer(data=payload)
    if serializer.is_valid():
        serializer.save()
        return Response(serializer.data, status=status.HTTP_201_CREATED)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


def getActivity(activity_id):
    try:
        activity = Activity.objects.get(id=activity_id)
        serializer = ActivitySerializer(activity)
        return Response(serializer.data)
    except Activity.DoesNotExist:
            return Response({'detail': 'Activity not found.'}, status=status.HTTP_404_NOT_FOUND)


def getActivities():
    activity = Activity.objects.all()
    serializer = ActivitySerializer(activity, many=True)
    return Response(serializer.data) 
    

def deleteActivity(activity_id):
     try:
        activity = Activity.objects.get(id=activity_id)
        activity.delete()
        return Response({'message': 'Activity deleted'}, status=status.HTTP_204_NO_CONTENT)
     except Activity.DoesNotExist:
        return Response({'detail': 'Activity not found.'}, status=status.HTTP_404_NOT_FOUND)


def updateActivity(activity_id, data):
    try:
        activity = Activity.objects.get(id=activity_id)
    except Activity.DoesNotExist:
        return Response({'detail': 'Activity not found.'}, status=status.HTTP_404_NOT_FOUND)
    
    payload = data.copy()
    payload["status"] = payload.get("status") or "unsettled"
    serializer = ActivitySerializer(activity,data = payload, partial=False)
    if serializer.is_valid():
        serializer.save()
        return Response(serializer.data)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
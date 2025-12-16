from backend.models import Activity, ActivityUser, Users
from rest_framework.response import Response
from rest_framework import status
from .serializers import ActivitySerializer


def validateUserInRequest(user, return_empty_list=False):
    if not user or not user.is_authenticated:
        if return_empty_list:
             return None, Response({
                'message': 'Brak użytkownika lub brak uwierzytelnienia.',
                'data': [],
                'status': status.HTTP_200_OK
            }, status=status.HTTP_200_OK)
        else:
             return None, Response({
                "message": "Brak danych uwierzytelniających.",
                "data": {},
                "status": status.HTTP_401_UNAUTHORIZED
            }, status=status.HTTP_401_UNAUTHORIZED)

    try:
        firebase_user_uid = user.uid
    except AttributeError:
        return None, Response({
            'message': 'Obiekt uwierzytelnienia użytkownika jest nieprawidłowy (brak UID).',
            'data': {},
            'status': status.HTTP_401_UNAUTHORIZED
        }, status=status.HTTP_401_UNAUTHORIZED)

    try:
        user_instance = Users.objects.get(firebase_uid=firebase_user_uid)
        return user_instance, None
    except Users.DoesNotExist:
        return None, Response({
            'message': 'Użytkownik uwierzytelniony, ale nie znaleziony w bazie danych.',
            'data': {},
            'status': status.HTTP_404_NOT_FOUND
        }, status=status.HTTP_404_NOT_FOUND)


def createActivity(data, user):
    user_instance, response = validateUserInRequest(user)
    if response:
        return response 

    payload = data.copy()
    payload["status"] = payload.get("status") or "unsettled"
    

    payload['creator_user_instance'] = user_instance 

    serializer = ActivitySerializer(data=payload)
    if serializer.is_valid():

        try:
             activity_instance = serializer.save(creator=user_instance)
        except Exception as e:
            return Response({
                'message': f'Błąd wewnętrzny serwera podczas tworzenia aktywności: {str(e)}',
                'data': {},
                'status': status.HTTP_500_INTERNAL_SERVER_ERROR
            }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
             
        return Response({
                'message': 'Aktywność utworzona pomyślnie.',
                'data': serializer.data,
                'status': status.HTTP_201_CREATED
            }, status=status.HTTP_201_CREATED)
    
    return Response({
                'message': 'Błąd podczas tworzenia Aktywności.',
                'data': serializer.errors,
                'status': status.HTTP_400_BAD_REQUEST
            }, status=status.HTTP_400_BAD_REQUEST)

def getActivity(activity_id):
    try:
        activity = Activity.objects.get(id=activity_id)
        serializer = ActivitySerializer(activity)
        return Response({
                'message': 'Aktywność pobrana pomyślnie.',
                'data': serializer.data,
                'status': status.HTTP_200_OK
            }, status=status.HTTP_200_OK)
    except Activity.DoesNotExist:
            return Response({
                'message': 'Aktywność nie znaleziona.',
                'data': {},
                'status': status.HTTP_404_NOT_FOUND
            }, status=status.HTTP_404_NOT_FOUND)


def getActivities(user):
    user_instance, response = validateUserInRequest(user, return_empty_list=True)
    if response:
        return response 

    user_activities_links = ActivityUser.objects.filter(user=user_instance).values('activity_id')
    activity_ids = [item['activity_id'] for item in user_activities_links]

    activities = Activity.objects.filter(id__in=activity_ids)
    
    serializer = ActivitySerializer(activities, many=True)
    return Response({
                'message': 'Aktywności pobrane pomyślnie.',
                'data': serializer.data,
                'status': status.HTTP_200_OK
            }, status=status.HTTP_200_OK)


def deleteActivity(activity_id):
     try:
        activity = Activity.objects.get(id=activity_id)
        activity.delete()
        return Response({
                'message': 'Aktywność usunięta pomyślnie.',
                'data': {},
                'status': status.HTTP_204_NO_CONTENT
            }, status=status.HTTP_204_NO_CONTENT)
     except Activity.DoesNotExist:
        return Response({
                'message': 'Aktywność nie znaleziona.',
                'data': {},
                'status': status.HTTP_404_NOT_FOUND
            }, status=status.HTTP_404_NOT_FOUND)

def updateActivity(activity_id, data):
    try:
        activity = Activity.objects.get(id=activity_id)
    except Activity.DoesNotExist:
        return Response({
                'message': 'Aktywność nie znaleziona.',
                'data': {},
                'status': status.HTTP_404_NOT_FOUND
            }, status=status.HTTP_404_NOT_FOUND)
    
    payload = data.copy()
    payload["status"] = payload.get("status") or "unsettled"
    serializer = ActivitySerializer(activity,data = payload, partial=False)
    if serializer.is_valid():
        serializer.save()
        return Response({
                'message': 'Aktywność zaktualizowana pomyślnie.',
                'data': serializer.data,
                'status': status.HTTP_200_OK
            }, status=status.HTTP_200_OK)
    return Response({
                'message': 'Błąd podczas aktualizowania Aktywności.',
                'data': serializer.errors,
                'status': status.HTTP_400_BAD_REQUEST
            }, status=status.HTTP_400_BAD_REQUEST)



def performActivityJoin(data, user): 
    activity_id = data.get('activity_id')
    
    user_instance, response = validateUserInRequest(user)
    if response:
        return response 

    if not activity_id:
        return Response({
            'message': 'Brak ID Aktywności.',
            'data': {}, 
            'status': status.HTTP_400_BAD_REQUEST
        }, status=status.HTTP_400_BAD_REQUEST)

    try:
        activity_instance = Activity.objects.get(id=activity_id)
    except Activity.DoesNotExist:
        return Response({
            'message': 'Aktywność nie znaleziona lub link jest nieprawidłowy.',
            'data': {}, 
            'status': status.HTTP_404_NOT_FOUND
        }, status=status.HTTP_404_NOT_FOUND)

    if ActivityUser.objects.filter(activity=activity_instance, user=user_instance).exists():
        return Response({
            'message': 'Jesteś już członkiem tej aktywności.',
            'data': {
                'activity_id': activity_id,
            },
            'status': status.HTTP_409_CONFLICT
        }, status=status.HTTP_409_CONFLICT)

    ActivityUser.objects.create(activity=activity_instance, user=user_instance)

    return Response({
        'message': 'Pomyślnie dołączono do aktywności.',
        'data': {
            'activity_id': activity_instance.id,
            'activity_title': activity_instance.title,
        },
        'status': status.HTTP_200_OK
    }, status=status.HTTP_200_OK)
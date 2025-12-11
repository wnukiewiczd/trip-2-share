from backend.models import Activity, ActivityUser, Users
from rest_framework.response import Response
from django.views.decorators.csrf import csrf_exempt
from rest_framework import status
from .serializers import ActivitySerializer


def createActivity(data, user):
    if not user or not user.is_authenticated:
        return Response({"detail": "Brak danych uwierzytelniających."}, status=status.HTTP_401_UNAUTHORIZED)
        
    try:
        firebase_user_uid = user.uid 
    except AttributeError:
        return Response({
            'message': 'Obiekt uwierzytelnienia użytkownika jest nieprawidłowy (brak UID).',
            'status': status.HTTP_401_UNAUTHORIZED
        }, status=status.HTTP_401_UNAUTHORIZED)
        
    try:
        user_instance = Users.objects.get(firebase_uid=firebase_user_uid)
    except Users.DoesNotExist:
        return Response({
            'message': 'Użytkownik uwierzytelniony, ale nie znaleziony w bazie danych.',
            'status': status.HTTP_404_NOT_FOUND
        }, status=status.HTTP_404_NOT_FOUND)
        
    payload = data.copy()
    payload["status"] = payload.get("status") or "unsettled"

    serializer = ActivitySerializer(data=payload)
    if serializer.is_valid():
        activity_instance = serializer.save() 
        
        try:
            ActivityUser.objects.create(activity=activity_instance, user=user_instance)
        except Exception as e:
            activity_instance.delete()
            return Response({
                'message': f'Błąd podczas przypisywania twórcy do aktywności: {str(e)}',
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
    if not user or not user.is_authenticated:
        return Response({
                    'message': 'Brak użytkownika lub brak uwierzytelnienia, zwrócono pustą listę.',
                    'data': [],
                    'status': status.HTTP_200_OK
                }, status=status.HTTP_200_OK)

    try:
        firebase_user_uid = user.uid 
    except AttributeError:
        return Response({
            'message': 'Obiekt uwierzytelnienia użytkownika jest nieprawidłowy (brak UID).',
            'data': [],
            'status': status.HTTP_401_UNAUTHORIZED
        }, status=status.HTTP_401_UNAUTHORIZED)
    
    try:
        user_instance = Users.objects.get(firebase_uid=firebase_user_uid)
    except Users.DoesNotExist:
        return Response({
            'message': 'Użytkownik uwierzytelniony, ale nie znaleziony w bazie danych.',
            'data': [],
            'status': status.HTTP_404_NOT_FOUND
        }, status=status.HTTP_404_NOT_FOUND)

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


def joinActivity(request):
    activity_id = request.data.get('activity_id')
    
    if not activity_id:
        return Response({
            'message': 'Brak ID Aktywności.',
            'status': status.HTTP_400_BAD_REQUEST
        }, status=status.HTTP_400_BAD_REQUEST)

    try:
        activity_instance = Activity.objects.get(id=activity_id)
    except Activity.DoesNotExist:
        return Response({
            'message': 'Aktywność nie znaleziona lub link jest nieprawidłowy.',
            'status': status.HTTP_404_NOT_FOUND
        }, status=status.HTTP_404_NOT_FOUND)

    try:
        firebase_user_uid = request.user.uid 
    except AttributeError:
        return Response({
        'message': 'Obiekt uwierzytelnienia użytkownika jest nieprawidłowy (brak UID).',
        'status': status.HTTP_401_UNAUTHORIZED
    }, status=status.HTTP_401_UNAUTHORIZED)
    
    try:
        user_instance = Users.objects.get(firebase_uid=firebase_user_uid)
    except Users.DoesNotExist:
        return Response({
        'message': 'Użytkownik uwierzytelniony, ale nie znaleziony w bazie danych.',
        'status': status.HTTP_404_NOT_FOUND
    }, status=status.HTTP_404_NOT_FOUND)

    if ActivityUser.objects.filter(activity=activity_instance, user=user_instance).exists():
        return Response({
            'message': 'Jesteś już członkiem tej aktywności.',
            'activity_id': activity_id,
            'status': status.HTTP_409_CONFLICT
        }, status=status.HTTP_409_CONFLICT)

    ActivityUser.objects.create(activity=activity_instance, user=user_instance)

    return Response({
        'message': 'Pomyślnie dołączono do aktywności.',
        'data': {
            'activity_id': activity_id,
            'activity_title': activity_instance.title,
        },
        'status': status.HTTP_200_OK
    }, status=status.HTTP_200_OK)
from django.urls import path, include


urlpatterns = [
    path('api/', include('api.urls')),
    path('api/firebase/', include('firebase.urls'))
]


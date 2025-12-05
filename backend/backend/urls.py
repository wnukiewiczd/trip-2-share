from django.urls import path, include


urlpatterns = [
    path('api/', include('api.urls')),
    path('firebase/', include('firebase.urls'))
]


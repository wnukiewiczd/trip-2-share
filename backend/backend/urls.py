from django.urls import path, include
from firebase.views import authActionRedirectView
from api.health import health_check

urlpatterns = [
    path('health/', health_check, name='health-check'),
    path('api/', include('api.urls')),
    path('firebase/', include('firebase.urls')),
    path('', authActionRedirectView, name='email-verification-landing'),
]


from django.urls import path, include
from firebase.views import VerificationLanding


urlpatterns = [
    path('api/', include('api.urls')),
    path('firebase/', include('firebase.urls')),
    path('', VerificationLanding, name='email-verification-landing'),
]


from django.urls import path, include
from firebase.views import emailVerificationLanding


urlpatterns = [
    path('api/', include('api.urls')),
    path('firebase/', include('firebase.urls')),
    path('', emailVerificationLanding, name='email-verification-landing'),
]


from django.urls import path, include
from firebase.views import authActionRedirectView

urlpatterns = [
    path('api/', include('api.urls')),
    path('firebase/', include('firebase.urls')),
    path('', authActionRedirectView, name='email-verification-landing'),
]


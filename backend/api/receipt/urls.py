from django.urls import path
from . import views

urlpatterns = [
    path('processData', views.processData),
    path('extractReceiptData', views.extractReceiptData),
]
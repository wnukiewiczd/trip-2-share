from django.urls import path
from . import views


urlpatterns = [
    path('', views.splits),
    path('<str:receipt_id>', views.split),
]

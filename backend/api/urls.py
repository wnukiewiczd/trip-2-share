from django.urls import path
from . import views

urlpatterns = [
    path('', views.getRoutes),
    path('receipt/', views.postReceipt),
]
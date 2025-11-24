from django.urls import path
from . import views

urlpatterns = [
    path('', views.payments),
    path('<str:payment_id>', views.payment),
]
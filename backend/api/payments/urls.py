from django.urls import path
from . import views

urlpatterns = [
    path('', views.payments),
    path('<int:payment_id>', views.payment),
]
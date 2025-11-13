from django.urls import path
from . import views

urlpatterns = [
    path('payments/', views.payments, name='payments'),
    path('payments/<int:payment_id>/', views.payment, name='payment'),
    path('splits/', views.splits, name='splits'),
    path('splits/<int:split_id>/', views.split, name='split'),
]
from django.urls import path
from . import views

# GET api/receipts/{receiptId}/payment-calculations/

urlpatterns = [
    path('<str:receipt_id>/payment-calculations/', views.paymentCalculations, name='paymentCalculations'),
]

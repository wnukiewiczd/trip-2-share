from django.urls import path
from . import views

# POST /ocrReader/extractReceiptData – ekstrakcja danych z obrazu paragonu

urlpatterns = [
    path('extractReceiptData', views.extractReceiptData),
]
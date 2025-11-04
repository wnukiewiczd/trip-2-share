from django.urls import path
from . import views

# GET /receipts/{id} – pobiera konkretny paragon
# PUT /receipts/{id} – aktualizuje konkretny paragon
# DELETE /receipts/{id} – usuwa konkretny paragon

# POST /receipts – tworzy nowy paragon
# GET /receipts – pobiera listę paragonów

urlpatterns = [
    path('', views.receipts),
    path('<str:id>', views.receipt),
    path('extractReceiptData', views.extractReceiptData),
]
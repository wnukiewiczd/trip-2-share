from django.urls import path,include

urlpatterns = [
    path('ocrReader/', include('api.ocr_reader.urls')),
    path('receipts/', include('api.receipts.urls')),
    path('members/', include('api.members.urls')),
    path('activities/', include('api.activities.urls')),
    path('payments/', include('api.payments.urls')),
    path('splits/', include('api.splits.urls')),
    path('receipts/', include('api.payment_calculations.urls')),

]
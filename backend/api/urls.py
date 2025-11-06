from django.urls import path,include
from . import views

urlpatterns = [
    path('', views.getRoutes),
    path('ocrReader/', include('api.ocr_reader.urls')),
    path('receipts/', include('api.receipts.urls')),
    path('members/', include('api.members.urls')),
    path('activities/', include('api.activities.urls')),
    path('gemini/', include('api.gemini.urls')),
]
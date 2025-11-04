from django.urls import path,include
from . import views

urlpatterns = [
    path('', views.getRoutes),
    path('receipts/', include('api.receipts.urls')),
    path('members/', include('api.members.urls')),
    path('activities/', include('api.activities.urls')),
]
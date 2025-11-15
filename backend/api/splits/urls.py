from django.urls import path
from . import views

urlpatterns = [
    path('', views.splits),
    path('<int:split_id>', views.split),
]
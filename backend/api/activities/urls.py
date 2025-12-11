from django.urls import path,include
from . import views

# POST /api/activities/ -> create, GET /api/activities/ -> lista
# GET /api/activities/{id} , PUT /api/activities/{id} , DELETE /api/activities/{id}

urlpatterns = [
    path('join/', views.join_activity),
    path('', views.activities),                         
    path('<str:activity_id>', views.activity),        
]
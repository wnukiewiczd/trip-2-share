from django.urls import path,include
from . import views

# POST /api/members/ -> create, GET /api/members/ -> lista
# GET /api/members/{id} , PUT /api/members/{id} , DELETE /api/members/{id}

urlpatterns = [
    path('', views.members),                         
    path('<str:member_id>', views.member),        
]
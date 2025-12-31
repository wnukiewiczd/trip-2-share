from django.urls import path,include
from . import views

# POST /api/members/ -> create, GET /api/members/ -> lista
# GET /api/members/{id} , PUT /api/members/{id} , DELETE /api/members/{id}
# GET /api/members/{id}/can-delete/{activity_id} -> check if member can be deleted from activity

urlpatterns = [
    path('', views.members),                         
    path('<str:member_id>/can-delete/<str:activity_id>', views.check_member_can_delete),
    path('<str:member_id>', views.member),        
]
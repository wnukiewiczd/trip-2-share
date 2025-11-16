from django.contrib import admin
from django.urls import path
from . import views


urlpatterns = [
    path("signup/", views.signUp),
    path("signin/", views.signIn),
    path("refresh/", views.firebaseRefresh),
    path("logout/", views.firebaseLogout),
    path('auth/ping/', views.auth_ping),
]

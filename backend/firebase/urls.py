from django.contrib import admin
from django.urls import path
from . import views

urlpatterns = [
    path("signup/", views.signUp),
    path("signin/", views.signIn),
    path("verify-email/", views.verifyEmail, name="verify_email"),
    path("resend-verification/", views.resendVerificationEmailView, name="resend_verification"),
    path("password-reset/", views.passwordReset, name="password_reset"),
    path("confirm-password-reset/", views.confirmPasswordReset, name="confirm_password_reset"),
    path("google-oauth-start/", views.googleOAuthStart, name="google_oauth_start"),
    path("google-oauth-callback/", views.googleOauthCallback, name="google_oauth_callback"),
    path("refresh/", views.firebaseRefresh),
    path("logout/", views.firebaseLogout),
    path("ping/", views.authPing),
    path("auth-action/", views.authActionRedirectView, name="auth_action_redirect"),
    path("google-login/", views.googleLogin, name="google_login"),
]

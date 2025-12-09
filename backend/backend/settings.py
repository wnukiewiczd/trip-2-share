from pathlib import Path
from dotenv import load_dotenv
import os
from django.http import HttpResponseRedirect

HttpResponseRedirect.allowed_schemes.extend(['exp', 'trip2share'])


# Build paths inside the project like this: BASE_DIR / 'subdir'.
BASE_DIR = Path(__file__).resolve().parent.parent

load_dotenv(BASE_DIR / ".env")

SECRET_KEY = os.getenv("DJANGO_SECRET_KEY")

PRODUCTION_HOSTNAME = os.getenv("PRODUCTION_HOSTNAME", "")
ALLOWED_HOSTS = [
    'localhost'
]
if PRODUCTION_HOSTNAME:
    ALLOWED_HOSTS.append(PRODUCTION_HOSTNAME)

CORS_ALLOW_ALL_ORIGINS = True # TRZEBA PAMIETAĆ ŻEBY NA PRODUKCJI WYŁĄCZYĆ

SECURE_REDIRECT_EXEMPT = []
ALLOWED_REDIRECT_SCHEMES = ['http', 'https', 'exp', 'trip2share']

ROOT_URLCONF = 'backend.urls'
DEBUG = True # WAŻNE: Na produkcji musi być False
WSGI_APPLICATION = 'backend.wsgi.application'

# Internationalization
LANGUAGE_CODE = 'en-us'
TIME_ZONE = 'UTC'
USE_I18N = True
USE_TZ = True

# Default primary key field type
DEFAULT_AUTO_FIELD = 'django.db.models.BigAutoField'

TEMPLATES = [
    {
        'BACKEND': 'django.template.backends.django.DjangoTemplates',
        'DIRS': [],
        'APP_DIRS': True,
        'OPTIONS': {
            'context_processors': [
                'django.template.context_processors.debug',
                'django.template.context_processors.request'
            ],
        },
    },
]

REST_FRAMEWORK = {
    'DEFAULT_AUTHENTICATION_CLASSES': [
        "firebase.auth.FirebaseAuthentication",
    ],
    'DEFAULT_PERMISSION_CLASSES': [
        'rest_framework.permissions.IsAuthenticated'
    ],
    'UNAUTHENTICATED_USER': None,
}

# Application definition
INSTALLED_APPS = [
    'django.contrib.contenttypes',
    'rest_framework',           
    'api',
    'backend',
    'corsheaders',
    'firebase',
]

MIDDLEWARE = [
    'corsheaders.middleware.CorsMiddleware', 
    'django.middleware.common.CommonMiddleware',
    'django.middleware.security.SecurityMiddleware',
    'django.middleware.common.CommonMiddleware',
    'django.middleware.csrf.CsrfViewMiddleware',
    'django.middleware.clickjacking.XFrameOptionsMiddleware',
]

CORS_ALLOW_CREDENTIALS = True

CORS_ALLOW_METHODS = [
    'DELETE',
    'GET',
    'OPTIONS',
    'PATCH',
    'POST',
    'PUT',
]

CORS_ALLOW_HEADERS = [
    'accept',
    'accept-encoding',
    'authorization',
    'content-type',
    'dnt',
    'origin',
    'user-agent',
    'x-csrftoken',
    'x-requested-with',
]

# Database
DATABASES = {
    'default': {
        'ENGINE': 'django.db.backends.mysql',
        'NAME': 'trip2share',
        'USER': 'root',
        'PASSWORD': 'root',
        'HOST': 'db',
        'PORT': '3306',
    }
}

LOGGING = {
    'version': 1,
    'disable_existing_loggers': False,
    'handlers': {
        'console': {
            'class': 'logging.StreamHandler',
            'level': 'INFO',
        },
    },
    'root': {
        'handlers': ['console'],
        'level': 'INFO',
    },
}
from pathlib import Path
from dotenv import load_dotenv
import os
from django.http import HttpResponseRedirect

HttpResponseRedirect.allowed_schemes.extend(['exp', 'trip2share'])


# Build paths inside the project like this: BASE_DIR / 'subdir'.
BASE_DIR = Path(__file__).resolve().parent.parent

load_dotenv(BASE_DIR / ".env")

SECRET_KEY = os.getenv("DJANGO_SECRET_KEY")
DEBUG = os.getenv("DEBUG", "False") == "True"

PRODUCTION_HOSTNAME = os.getenv("PRODUCTION_HOSTNAME", "")
ALLOWED_HOSTS = [
    'localhost'
]
if PRODUCTION_HOSTNAME:
    ALLOWED_HOSTS.append(PRODUCTION_HOSTNAME)

WEB_DASHBOARD_HOSTNAME = os.getenv("WEB_DASHBOARD_HOSTNAME", "")

if WEB_DASHBOARD_HOSTNAME:
    ALLOWED_HOSTS.append(WEB_DASHBOARD_HOSTNAME)

CORS_ALLOW_ALL_ORIGINS = DEBUG
if not CORS_ALLOW_ALL_ORIGINS and WEB_DASHBOARD_HOSTNAME:
    CORS_ALLOWED_ORIGINS = [
        f"http://{WEB_DASHBOARD_HOSTNAME}",
        f"https://{WEB_DASHBOARD_HOSTNAME}",
    ]

SECURE_REDIRECT_EXEMPT = []
ALLOWED_REDIRECT_SCHEMES = ['http', 'https', 'exp', 'trip2share']

ROOT_URLCONF = 'backend.urls'
WSGI_APPLICATION = 'backend.wsgi.application'

# Proxy SSL header (Traefik/nginx terminates SSL)
SECURE_PROXY_SSL_HEADER = ('HTTP_X_FORWARDED_PROTO', 'https')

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
        'NAME': os.getenv('DB_NAME', 'trip2share'),
        'USER': os.getenv('DB_USER', 'root'),
        'PASSWORD': os.getenv('DB_PASSWORD', 'root'),
        'HOST': os.getenv('DB_HOST', 'db'),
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
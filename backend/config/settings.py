from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent

SECRET_KEY = 'django-insecure-test-key'

DEBUG = True

ALLOWED_HOSTS = []
ROOT_URLCONF = 'config.urls'

INSTALLED_APPS = [
    'django.contrib.admin',
    'django.contrib.auth',
    'django.contrib.contenttypes',
    'django.contrib.sessions',
    'django.contrib.messages',
    'django.contrib.staticfiles',
    'rest_framework',
    'corsheaders',
    'user',
]

MIDDLEWARE = [
    'django.middleware.security.SecurityMiddleware',
    'django.contrib.sessions.middleware.SessionMiddleware',
    'django.middleware.common.CommonMiddleware',
    'django.middleware.csrf.CsrfViewMiddleware',
    'django.contrib.auth.middleware.AuthenticationMiddleware',
    'django.contrib.messages.middleware.MessageMiddleware',
        'corsheaders.middleware.CorsMiddleware',

]

TEMPLATES = [
    {
        'BACKEND': 'django.template.backends.django.DjangoTemplates',
        'APP_DIRS': True,
        'OPTIONS': {
            'context_processors': [
                'django.template.context_processors.request',
                'django.contrib.auth.context_processors.auth',
                'django.contrib.messages.context_processors.messages', 
            ],
        },
    },
]


ROBOFLOW_API_KEY = "q3rfeNMci8g7CAXX4teN"


ROBOFLOW_MODELS = {
    "modele_1": {
        "workspace": "salma-njm",
        "project": "equipement_detector",
        "version": 1,
        "labels_autorises": ["dumbbell", "mat", "exercice_ball", "jump_rope", "resistance_band"],
    },
    "modele_2": {
        "workspace": "salmas-workspace-sqhug",
        "project": "equipement1_detector",
        "version": 1,
        "labels_autorises": ["medicine_ball", "gym_bike", "pull_up_bar", "treadmill"],
    }
}

DATA_UPLOAD_MAX_NUMBER_FILES = 5 
FILE_UPLOAD_MAX_MEMORY_SIZE = 8 * 1024 * 1024
# Ajouter après ROBOFLOW_MODELS
MAX_UPLOAD_IMAGES = 5
MAX_FILE_SIZE_MB = 8

DATABASES = {
    'default': {
        'ENGINE': 'django.db.backends.postgresql',
        'NAME': 'ai_coaching',
        'USER': 'postgres',
        'PASSWORD': 'postgres123',  
        'HOST': 'localhost',
        'PORT': '5432',
    }
}
CORS_ALLOW_ALL_ORIGINS = True

# ✅ Static (obligatoire sinon warning)
STATIC_URL = 'static/'
MEDIA_URL = "/media/"
MEDIA_ROOT = BASE_DIR / "media"
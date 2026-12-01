import os
from .base import *  # noqa

DEBUG = True

# Cho phép tất cả host trong môi trường dev
ALLOWED_HOSTS = ['*']

# Khi chạy local ngoài Docker (Windows), .env mặc định có DB_HOST=db (dành cho Docker Compose).
# Tự động chuyển sang db.sqlite3 nếu không chạy trong container Docker.
if DATABASES['default'].get('HOST') == 'db' and not os.path.exists('/.dockerenv'):  # noqa: F405
    DATABASES = {
        'default': {
            'ENGINE': 'django.db.backends.sqlite3',
            'NAME': BASE_DIR / 'db.sqlite3',  # noqa: F405
        }
    }

# Hiển thị SQL queries trong console (bật khi cần debug)
# LOGGING = {
#     'version': 1,
#     'handlers': {'console': {'class': 'logging.StreamHandler'}},
#     'loggers': {'django.db.backends': {'handlers': ['console'], 'level': 'DEBUG'}},
# }

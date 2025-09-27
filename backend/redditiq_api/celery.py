import os
from celery import Celery

# Make sure Django settings are available for Celery
os.environ.setdefault("DJANGO_SETTINGS_MODULE", "redditiq_api.settings")

# Read broker/result from REDIS_URL. Fallback to local default.
REDIS_URL = os.getenv("REDIS_URL", "redis://localhost:6379/0")

app = Celery(
    "redditiq_api",
    broker=REDIS_URL,
    backend=REDIS_URL,
)

# Load Django settings
app.config_from_object("django.conf:settings", namespace="CELERY")

# Autodiscover tasks.py in installed apps
app.autodiscover_tasks()

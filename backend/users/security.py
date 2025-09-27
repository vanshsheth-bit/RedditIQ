from django.core.cache import cache
from django.utils import timezone
from rest_framework.response import Response
from rest_framework import status

def check_login_attempts(request):
    ip = request.META.get('REMOTE_ADDR', '')
    cache_key = f'failed_attempts_{ip}'
    failed_attempts = cache.get(cache_key, 0)
    return failed_attempts

def handle_failed_attempt(request):
    ip = request.META.get('REMOTE_ADDR', '')
    cache_key = f'failed_attempts_{ip}'
    failed_attempts = cache.get(cache_key, 0) + 1
    cache.set(cache_key, failed_attempts, timeout=3600)  # 1 hour timeout
    return failed_attempts

def reset_login_attempts(request):
    ip = request.META.get('REMOTE_ADDR', '')
    cache_key = f'failed_attempts_{ip}'
    cache.delete(cache_key)

from __future__ import annotations

import hashlib
import datetime as dt
from typing import Optional, Tuple

from django.utils import timezone
from rest_framework.authentication import BaseAuthentication
from rest_framework import exceptions

from .models import ApiKey


def _sha256(s: str) -> str:
    return hashlib.sha256(s.encode("utf-8")).hexdigest()


class ApiKeyAuthentication(BaseAuthentication):
    """Authenticate using an API key passed via Authorization: Bearer <key>
    or X-API-Key header. Sets request.user to ApiKey.owner on success.
    """

    keyword = "Bearer"

    def authenticate(self, request) -> Optional[Tuple[object, None]]:
        raw = self._get_token(request)
        if not raw:
            return None
        key_hash = _sha256(raw)
        try:
            ak = ApiKey.objects.select_related("owner").get(key_hash=key_hash, status="active")
        except ApiKey.DoesNotExist:
            raise exceptions.AuthenticationFailed("Invalid API key")

        # Monthly reset logic
        now = timezone.now()
        if ak.monthly_reset_at is None or ak.monthly_reset_at.date().replace(day=1) != now.date().replace(day=1):
            ak.monthly_usage = 0
            # set to first day of this month at 00:00
            ak.monthly_reset_at = now.replace(day=1, hour=0, minute=0, second=0, microsecond=0)
            ak.save(update_fields=["monthly_usage", "monthly_reset_at"])

        # Attach for downstream views
        request.api_key = ak  # type: ignore[attr-defined]
        return (ak.owner, None)

    def _get_token(self, request) -> Optional[str]:
        # Authorization: Bearer <token>
        auth = request.headers.get("Authorization")
        if auth and auth.startswith(self.keyword + " "):
            return auth.split(" ", 1)[1].strip()
        # X-API-Key
        xkey = request.headers.get("X-API-Key")
        if xkey:
            return xkey.strip()
        return None

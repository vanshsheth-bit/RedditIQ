from typing import Tuple, Optional

from django.contrib.auth.models import AnonymousUser
from rest_framework.authentication import BaseAuthentication
from rest_framework.exceptions import AuthenticationFailed
from rest_framework.request import Request
from rest_framework_simplejwt.authentication import JWTAuthentication


class CookieJWTAuthentication(BaseAuthentication):
    """Authenticate using JWT access token stored in HttpOnly cookie named 'access'.

    Falls back to Authorization: Bearer header if cookie is absent,
    leveraging SimpleJWT's JWTAuthentication for validation.
    """

    www_authenticate_realm = "api"

    def __init__(self) -> None:
        self._jwt_auth = JWTAuthentication()

    def authenticate(self, request: Request) -> Optional[Tuple[object, object]]:
        # Try cookie first
        raw_token = request.COOKIES.get("access")
        if not raw_token:
            # Fallback to Authorization header
            header = self._jwt_auth.get_header(request)
            if header is None:
                return None
            raw_token = self._jwt_auth.get_raw_token(header)
            if raw_token is None:
                return None
        validated_token = self._jwt_auth.get_validated_token(raw_token)
        return self._jwt_auth.get_user(validated_token), validated_token

    def authenticate_header(self, request: Request) -> str:
        return f"Bearer realm=\"{self.www_authenticate_realm}\""

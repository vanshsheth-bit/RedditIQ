from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status, permissions
from django.contrib.auth.models import User
from django.contrib.auth import authenticate
from django.conf import settings
import logging
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView
from rest_framework_simplejwt.serializers import TokenRefreshSerializer
from rest_framework_simplejwt.tokens import RefreshToken
from django.db import transaction
from .security import check_login_attempts, handle_failed_attempt, reset_login_attempts
from .serializers import RegisterSerializer, UserSerializer


class RegisterView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        serializer = RegisterSerializer(data=request.data)
        if serializer.is_valid():
            user = serializer.save()
            return Response({
                "id": user.id,
                "username": user.username,
            }, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

class MeView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        user: User = request.user
        if settings.DEBUG:
            logger = logging.getLogger(__name__)
            logger.info(
                "[auth.me] user=%s has_access_cookie=%s has_refresh_cookie=%s path=%s",
                getattr(user, 'username', 'anon'),
                'access' in request.COOKIES,
                'refresh' in request.COOKIES,
                request.path,
            )
        # Return full user info using serializer (includes first_name and last_name)
        return Response(UserSerializer(user).data)


def _set_cookie(response: Response, key: str, value: str, max_age: int | None = None):
    secure = getattr(settings, 'COOKIE_SECURE', not settings.DEBUG)
    response.set_cookie(
        key,
        value,
        httponly=True,
        samesite="Lax",
        secure=secure,
        max_age=max_age,
        path="/",
    )


def _delete_cookie(response: Response, key: str):
    response.delete_cookie(key, path="/")


class LoginView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request, *args, **kwargs):
        # Check login attempts
        failed_attempts = check_login_attempts(request)
        if failed_attempts >= getattr(settings, 'MAX_LOGIN_ATTEMPTS', 5):
            return Response(
                {"error": "Too many failed attempts. Please try again later."},
                status=status.HTTP_429_TOO_MANY_REQUESTS
            )

        username = (request.data.get('username') or '').strip()
        password = request.data.get('password') or ''

        if not username or not password:
            return Response(
                {"error": "Username and password are required.", "fields": {"username": not bool(username), "password": not bool(password)}},
                status=status.HTTP_400_BAD_REQUEST
            )

        # Check if user exists first to provide specific message
        user_obj = User.objects.filter(username__iexact=username).first()
        if not user_obj:
            attempts_left = getattr(settings, 'MAX_LOGIN_ATTEMPTS', 5) - handle_failed_attempt(request) - 1
            return Response(
                {"error": "No account found with that username.", "fields": {"username": True}, "attempts_left": max(attempts_left, 0)},
                status=status.HTTP_400_BAD_REQUEST
            )

        user = authenticate(username=user_obj.username, password=password)
        if user is None:
            attempts_left = getattr(settings, 'MAX_LOGIN_ATTEMPTS', 5) - handle_failed_attempt(request) - 1
            return Response(
                {"error": "Incorrect password.", "fields": {"password": True}, "attempts_left": max(attempts_left, 0)},
                status=status.HTTP_401_UNAUTHORIZED
            )

        # Reset failed attempts on successful login
        reset_login_attempts(request)

        refresh = RefreshToken.for_user(user)

        response = Response({
            'user': UserSerializer(user).data,
        })

        # Set secure, httpOnly cookies
        _set_cookie(response, "access", str(refresh.access_token),
                   max_age=int(settings.SIMPLE_JWT['ACCESS_TOKEN_LIFETIME'].total_seconds()))
        _set_cookie(response, "refresh", str(refresh),
                   max_age=int(settings.SIMPLE_JWT['REFRESH_TOKEN_LIFETIME'].total_seconds()))
        if settings.DEBUG:
            logger = logging.getLogger(__name__)
            logger.info(
                "[auth.login] success user=%s set_access_cookie=%s set_refresh_cookie=%s path=%s",
                getattr(user, 'username', 'unknown'),
                True,
                True,
                request.path,
            )

        return response


class RefreshView(TokenRefreshView):
    permission_classes = [permissions.AllowAny]
    serializer_class = TokenRefreshSerializer

    def post(self, request, *args, **kwargs):
        refresh_token = request.COOKIES.get('refresh')
        if not refresh_token:
            if settings.DEBUG:
                logger = logging.getLogger(__name__)
                logger.info("[auth.refresh] missing refresh cookie; path=%s", request.path)
            return Response(
                {"error": "No refresh token provided"}, 
                status=status.HTTP_401_UNAUTHORIZED
            )

        try:
            with transaction.atomic():
                # Invalidate old refresh token
                old_token = RefreshToken(refresh_token)
                old_token.blacklist()

                # Create new tokens for the same user
                user_id = old_token.get('user_id')
                if user_id is None:
                    if settings.DEBUG:
                        logging.getLogger(__name__).info("[auth.refresh] old_token missing user_id")
                    raise Exception("invalid token payload")
                user = User.objects.filter(id=user_id).first()
                if user is None:
                    if settings.DEBUG:
                        logging.getLogger(__name__).info("[auth.refresh] user not found for id=%s", user_id)
                    raise Exception("user not found")
                refresh = RefreshToken.for_user(user)
                
                response = Response({
                    'access': str(refresh.access_token),
                })
                
                # Set new refresh token in httpOnly cookie
                _set_cookie(response, "access", str(refresh.access_token),
                          max_age=int(settings.SIMPLE_JWT['ACCESS_TOKEN_LIFETIME'].total_seconds()))
                _set_cookie(response, "refresh", str(refresh),
                          max_age=int(settings.SIMPLE_JWT['REFRESH_TOKEN_LIFETIME'].total_seconds()))
                if settings.DEBUG:
                    logger = logging.getLogger(__name__)
                    logger.info("[auth.refresh] success set_access_cookie=True set_refresh_cookie=True path=%s", request.path)
                
                return response
                
        except Exception as e:
            if settings.DEBUG:
                logger = logging.getLogger(__name__)
                logger.info("[auth.refresh] failed invalid/blacklisted token; path=%s err=%s", request.path, e)
            return Response(
                {"error": "Invalid refresh token"}, 
                status=status.HTTP_401_UNAUTHORIZED
            )


class LogoutView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        refresh_token = request.COOKIES.get('refresh')
        if refresh_token:
            try:
                token = RefreshToken(refresh_token)
                token.blacklist()
            except:
                pass
                
        response = Response({"detail": "Successfully logged out"})
        _delete_cookie(response, "access")
        _delete_cookie(response, "refresh")
        if settings.DEBUG:
            logger = logging.getLogger(__name__)
            logger.info("[auth.logout] deleted_cookies access,refresh path=%s", request.path)
        return response


class LogoutAllDevicesView(APIView):
    permission_classes = [permissions.IsAuthenticated]
    
    def post(self, request):
        # Blacklist all refresh tokens for this user
        for token in RefreshToken.objects.filter(user=request.user):
            token.blacklist()
        
        response = Response({"detail": "Successfully logged out from all devices"})
        _delete_cookie(response, 'access')
        _delete_cookie(response, 'refresh')
        if settings.DEBUG:
            logger = logging.getLogger(__name__)
            logger.info("[auth.logout_all] user=%s blacklisted_all refresh cookies deleted path=%s",
                        getattr(request.user, 'username', 'unknown'), request.path)
        return response

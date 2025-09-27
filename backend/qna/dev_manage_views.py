from __future__ import annotations

import secrets
import hashlib
from django.utils import timezone
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import permissions, status

from .models import ApiKey


def _sha256(s: str) -> str:
    return hashlib.sha256(s.encode("utf-8")).hexdigest()


class DevKeyRotateView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        user = request.user
        name = (request.data or {}).get("name") or "Default"
        # Preserve usage stats from the latest active key (same name if present, else any active)
        prev = (
            ApiKey.objects.filter(owner=user, name=name, status="active").order_by("-created_at").first()
            or ApiKey.objects.filter(owner=user, status="active").order_by("-created_at").first()
        )
        carry_plan = getattr(prev, "plan", "free")
        carry_monthly_usage = getattr(prev, "monthly_usage", 0)
        carry_last_used_at = getattr(prev, "last_used_at", None)
        carry_monthly_reset_at = getattr(prev, "monthly_reset_at", timezone.now().replace(day=1, hour=0, minute=0, second=0, microsecond=0))
        # Create a new raw key and store its hash
        raw_key = "riq_" + secrets.token_urlsafe(48)
        key_hash = _sha256(raw_key)

        # Revoke existing active keys with same name (optional policy)
        ApiKey.objects.filter(owner=user, name=name, status="active").update(status="revoked")

        ak = ApiKey.objects.create(
            owner=user,
            name=name,
            key_hash=key_hash,
            plan=carry_plan,  # preserve existing plan on rotation
            status="active",
            monthly_usage=carry_monthly_usage,  # preserve usage for current billing month
            monthly_reset_at=carry_monthly_reset_at,
            last_used_at=carry_last_used_at,
        )
        return Response({
            "api_key": raw_key,  # return once; client must store it securely
            "plan": ak.plan,
            "status": ak.status,
            "created_at": ak.created_at,
            "monthly_usage": ak.monthly_usage,
            "monthly_reset_at": ak.monthly_reset_at,
            "last_used_at": ak.last_used_at,
        }, status=status.HTTP_201_CREATED)


class DevUsageView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        user = request.user
        ak = ApiKey.objects.filter(owner=user, status="active").order_by("-created_at").first()
        if not ak:
            return Response({
                "has_key": False,
                "plan": None,
                "active_plan": None,
                "subscription_active": False,
                "monthly_usage": 0,
                "monthly_limit": 0,
                "last_used_at": None,
            })

        # Map plan to limits (mirrors dev_views)
        PLAN_LIMITS = {
            "free": {"monthly": 1000},
            "hobby": {"monthly": 10000},
            "pro": {"monthly": 100000},
            "enterprise": {"monthly": 1000000},
        }
        limit = PLAN_LIMITS.get(ak.plan, PLAN_LIMITS["free"])['monthly']
        # For now, treat 'free' plan as active subscription; paid plans to be set true after checkout/webhook later
        subscription_active = True if ak.plan == "free" else False
        return Response({
            "has_key": True,
            "plan": ak.plan,
            "active_plan": ak.plan,
            "subscription_active": subscription_active,
            "monthly_usage": ak.monthly_usage,
            "monthly_limit": limit,
            "last_used_at": ak.last_used_at,
            "created_at": ak.created_at,
        })

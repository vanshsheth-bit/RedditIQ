from __future__ import annotations

from typing import Tuple
from django.utils import timezone
from rest_framework.response import Response
from rest_framework import status, permissions
from rest_framework.views import APIView

from .dev_auth import ApiKeyAuthentication
from .views import SearchView, QueryListView
from .utils import token_bucket_take
from drf_spectacular.utils import extend_schema, OpenApiResponse, OpenApiExample

# Plan configs (could be moved to settings)
PLAN_LIMITS = {
    "free": {"monthly": 1000, "rps": 2, "burst": 5},
    "hobby": {"monthly": 10000, "rps": 5, "burst": 10},
    "pro": {"monthly": 100000, "rps": 10, "burst": 20},
    "enterprise": {"monthly": 1000000, "rps": 20, "burst": 40},
}


def _plan_limits(plan: str) -> Tuple[int, float, int]:
    cfg = PLAN_LIMITS.get(plan, PLAN_LIMITS["free"])
    return cfg["monthly"], cfg["rps"], cfg["burst"]


class DevSearchView(SearchView):
    authentication_classes = [ApiKeyAuthentication]
    permission_classes = [permissions.AllowAny]

    @extend_schema(
        operation_id="dev_search_create",
        tags=["Developer API"],
        auth=[{"ApiKeyAuth": []}],
        request={
            'application/json': {
                'type': 'object',
                'properties': {
                    'query': {'type': 'string', 'example': 'best budget phone 2025'},
                },
                'required': ['query']
            }
        },
        responses={
            200: OpenApiResponse(description="Search results with summary, pros/cons, sentiment, mentions, sources"),
            402: OpenApiResponse(description="Quota exceeded"),
            429: OpenApiResponse(description="Rate limited"),
            401: OpenApiResponse(description="Missing/invalid API key"),
        },
        examples=[
            OpenApiExample(
                'curl',
                description='curl example',
                request_only=True,
                value={"query": "best budget phone 2025"},
            ),
            OpenApiExample(
                'node_fetch',
                description='Node/TS fetch example',
                request_only=True,
                value={"query": "best budget phone 2025"},
            ),
            OpenApiExample(
                'python_requests',
                description='Python requests example',
                request_only=True,
                value={"query": "best budget phone 2025"},
            ),
            OpenApiExample(
                'response',
                response_only=True,
                value={
                    'summary': 'Community prefers Lenovo Legion and ASUS TUF for gaming; MacBook Air praised for portability but above budget.',
                    'pros': ['Value for money', 'Good thermals'],
                    'cons': ['Heavier than ultrabooks', 'Average speakers'],
                    'sentiment': {'positive': 70, 'neutral': 20, 'negative': 10},
                    'mentions': [{'term': 'Lenovo Legion', 'count': 35}, {'term': 'ASUS TUF', 'count': 22}],
                    'sources': [{'title': 'Best laptops under $800', 'url': 'https://www.reddit.com/r/laptops/...'}],
                    'stale': False,
                    'last_refreshed': '2025-09-27T12:34:56Z'
                }
            ),
        ],
    )
    def post(self, request):  # type: ignore[override]
        ak = getattr(request, "api_key", None)
        if not ak:
            return Response({"error": "missing_api_key"}, status=status.HTTP_401_UNAUTHORIZED)
        monthly, rps, burst = _plan_limits(ak.plan)
        # per-key rate limit
        bucket = f"dev:{ak.key_hash}"
        allowed = token_bucket_take(bucket, rate_per_sec=rps, burst=burst)
        if not allowed:
            resp = Response({"error": "rate_limited", "detail": "Too many requests"}, status=status.HTTP_429_TOO_MANY_REQUESTS)
            resp["X-RateLimit-Limit"] = str(rps)
            resp["X-RateLimit-Remaining"] = "0"
            resp["X-RateLimit-Reset"] = "1"
            return resp
        # monthly quota
        if ak.monthly_usage >= monthly:
            return Response({"error": "quota_exceeded", "detail": "Upgrade plan to continue"}, status=402)

        # Delegate to standard SearchView logic (sets caching, freshness, CB/TB, Celery)
        resp = super().post(request)

        # Increment usage on success
        try:
            if resp.status_code == 200:
                ak.monthly_usage += 1
                ak.last_used_at = timezone.now()
                ak.save(update_fields=["monthly_usage", "last_used_at"])
        except Exception:
            pass
        resp["X-RateLimit-Limit"] = str(rps)
        resp["X-RateLimit-Remaining"] = "1"
        resp["X-RateLimit-Reset"] = "1"
        return resp


class DevQueriesView(QueryListView):
    authentication_classes = [ApiKeyAuthentication]
    permission_classes = [permissions.AllowAny]

    @extend_schema(
        operation_id="dev_queries_list",
        tags=["Developer API"],
        auth=[{"ApiKeyAuth": []}],
        responses={200: OpenApiResponse(description="Recent queries list")},
        examples=[
            OpenApiExample(
                'curl',
                description='curl example for GET',
                request_only=True,
                value={},
            ),
            OpenApiExample(
                'node_fetch',
                description='Node/TS fetch example for GET',
                request_only=True,
                value={},
            ),
            OpenApiExample(
                'python_requests',
                description='Python requests example for GET',
                request_only=True,
                value={},
            ),
        ],
    )
    def get(self, request):  # type: ignore[override]
        ak = getattr(request, "api_key", None)
        if not ak:
            return Response({"error": "missing_api_key"}, status=status.HTTP_401_UNAUTHORIZED)
        monthly, rps, burst = _plan_limits(ak.plan)
        # per-key rate limit for reads (more lenient since it's DB only)
        bucket = f"devq:{ak.key_hash}"
        allowed = token_bucket_take(bucket, rate_per_sec=max(1.0, rps), burst=max(5, burst))
        if not allowed:
            resp = Response({"error": "rate_limited", "detail": "Too many requests"}, status=status.HTTP_429_TOO_MANY_REQUESTS)
            resp["X-RateLimit-Limit"] = str(max(1.0, rps))
            resp["X-RateLimit-Remaining"] = "0"
            resp["X-RateLimit-Reset"] = "1"
            return resp
        # Do not count queries list against monthly usage by default
        resp = super().get(request)
        resp["X-RateLimit-Limit"] = str(max(1.0, rps))
        resp["X-RateLimit-Remaining"] = "1"
        resp["X-RateLimit-Reset"] = "1"
        return resp

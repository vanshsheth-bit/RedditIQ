from __future__ import annotations

from django.db import models
from django.utils import timezone
from django.contrib.auth.models import User


class Query(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name="queries")
    text = models.CharField(max_length=500)
    normalized_text = models.CharField(max_length=520, db_index=True, default="")
    created_at = models.DateTimeField(auto_now_add=True)
    # AI outputs
    ai_summary = models.TextField(null=True, blank=True)
    ai_pros = models.JSONField(default=list, blank=True)
    ai_cons = models.JSONField(default=list, blank=True)
    ai_sentiment = models.JSONField(null=True, blank=True)
    last_refreshed = models.DateTimeField(null=True, blank=True)

    class Meta:
        indexes = [
            models.Index(fields=["user", "text"]),
            models.Index(fields=["normalized_text"], name="qna_query_norm_idx"),
        ]

    def __str__(self) -> str:  # pragma: no cover
        return f"{self.user.username}: {self.text[:40]}"


class Thread(models.Model):
    query = models.ForeignKey(Query, on_delete=models.CASCADE, related_name="threads")
    title = models.TextField()
    url = models.URLField()
    score = models.IntegerField(default=0)

    def __str__(self) -> str:  # pragma: no cover
        return self.title[:60]
class Comment(models.Model):
    thread = models.ForeignKey(Thread, on_delete=models.CASCADE, related_name="comments")
    body = models.TextField()
    score = models.IntegerField(default=0)
    created_at = models.DateTimeField(default=timezone.now)


class ApiKey(models.Model):
    PLAN_CHOICES = (
        ("free", "Free"),
        ("hobby", "Hobby"),
        ("pro", "Pro"),
        ("enterprise", "Enterprise"),
    )
    STATUS_CHOICES = (
        ("active", "Active"),
        ("revoked", "Revoked"),
        ("suspended", "Suspended"),
    )

    owner = models.ForeignKey(User, on_delete=models.CASCADE, related_name="api_keys")
    name = models.CharField(max_length=120, default="Default")
    key_hash = models.CharField(max_length=128, unique=True, db_index=True)
    plan = models.CharField(max_length=20, choices=PLAN_CHOICES, default="free")
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default="active")
    monthly_usage = models.IntegerField(default=0)
    monthly_reset_at = models.DateTimeField(null=True, blank=True)
    last_used_at = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self) -> str:  # pragma: no cover
        return f"{self.owner.username}:{self.name}:{self.plan}:{self.status}"

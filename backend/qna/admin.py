from django.contrib import admin
from .models import Query, Thread, Comment, ApiKey


@admin.register(Query)
class QueryAdmin(admin.ModelAdmin):
    list_display = ("id", "user", "text", "normalized_text", "last_refreshed", "created_at")
    search_fields = ("text", "normalized_text", "user__username")
    list_filter = ("created_at",)


@admin.register(Thread)
class ThreadAdmin(admin.ModelAdmin):
    list_display = ("id", "query", "title", "score")
    search_fields = ("title",)


@admin.register(Comment)
class CommentAdmin(admin.ModelAdmin):
    list_display = ("id", "thread", "score", "created_at")
    search_fields = ("body",)


@admin.register(ApiKey)
class ApiKeyAdmin(admin.ModelAdmin):
    list_display = ("id", "owner", "name", "plan", "status", "monthly_usage", "last_used_at", "created_at")
    search_fields = ("owner__username", "name")
    list_filter = ("plan", "status")
from django.contrib import admin

# Register your models here.

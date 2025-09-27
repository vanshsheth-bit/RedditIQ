from django.urls import path
from .views import health, SearchView, QueryListView
from django.urls import include
from .dev_manage_views import DevKeyRotateView, DevUsageView

urlpatterns = [
    path("health/", health, name="health"),
    path("search/", SearchView.as_view(), name="search"),
    path("queries/", QueryListView.as_view(), name="queries"),
    # Dev dashboard management endpoints (cookie-authenticated)
    path("dev/keys/rotate", DevKeyRotateView.as_view(), name="dev-key-rotate"),
    path("dev/usage", DevUsageView.as_view(), name="dev-usage"),
]

dev_urlpatterns = ([
    path("search/", __import__("qna.dev_views").dev_views.DevSearchView.as_view(), name="dev-search"),
    path("queries/", __import__("qna.dev_views").dev_views.DevQueriesView.as_view(), name="dev-queries"),
], "dev")

from django.urls import path
from .dev_views import DevSearchView, DevQueriesView

urlpatterns = [
    path("search/", DevSearchView.as_view(), name="dev-search"),
    path("queries/", DevQueriesView.as_view(), name="dev-queries"),
]

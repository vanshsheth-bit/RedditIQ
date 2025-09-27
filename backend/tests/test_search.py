import json
import pytest
from django.contrib.auth.models import User
from rest_framework.test import APIClient
from rest_framework_simplejwt.tokens import RefreshToken


MOCK_ITEMS = [
    {
        "title": "Lenovo Legion discussion",
        "url": "https://www.reddit.com/r/laptops/comments/abc123",
        "score": 120,
        "comments": [
            {"body": "Great value", "score": 10},
            {"body": "Runs hot", "score": 3},
        ],
    },
    {
        "title": "ASUS TUF experiences",
        "url": "https://www.reddit.com/r/laptops/comments/def456",
        "score": 80,
        "comments": [
            {"body": "Solid keyboard", "score": 5},
        ],
    },
]


@pytest.mark.django_db
class TestSearchEndpoint:
    def _auth_client(self, user: User) -> APIClient:
        client = APIClient()
        access = str(RefreshToken.for_user(user).access_token)
        # Our API reads the JWT from 'access' cookie via CookieJWTAuthentication
        client.cookies["access"] = access
        return client

    def test_requires_auth(self):
        client = APIClient()
        res = client.post("/api/search/", data={"query": "test"}, format="json")
        assert res.status_code == 401

    def test_validation_error(self, monkeypatch):
        # Disable rate limit and cache
        monkeypatch.setattr("qna.views.rate_limit_hit", lambda *args, **kwargs: False)
        monkeypatch.setattr("qna.views.cache_get", lambda *args, **kwargs: None)
        monkeypatch.setattr("qna.views.cache_set", lambda *args, **kwargs: None)
        user = User.objects.create_user(username="alice", password="password123")
        client = self._auth_client(user)
        res = client.post("/api/search/", data={}, format="json")
        assert res.status_code == 400
        body = res.json()
        assert body.get("error") == "invalid request"
        assert "query" in body.get("details", {})

    def test_success(self, monkeypatch):
        # Mock reddit_search to avoid external calls
        monkeypatch.setattr("qna.views.reddit_search", lambda q, **k: MOCK_ITEMS)
        # Disable rate limit and cache
        monkeypatch.setattr("qna.views.rate_limit_hit", lambda *args, **kwargs: False)
        monkeypatch.setattr("qna.views.cache_get", lambda *args, **kwargs: None)
        monkeypatch.setattr("qna.views.cache_set", lambda *args, **kwargs: None)
        user = User.objects.create_user(username="bob", password="password123")
        client = self._auth_client(user)
        res = client.post("/api/search/", data={"query": "Best laptop under $800 in 2025?"}, format="json")
        assert res.status_code == 200
        body = res.json()
        # Ensure required keys exist and types look correct
        for key in ["summary", "pros", "cons", "sentiment", "mentions", "sources"]:
            assert key in body
        assert isinstance(body["pros"], list)
        assert isinstance(body["cons"], list)
        assert set(body["sentiment"].keys()) == {"positive", "neutral", "negative"}
        assert isinstance(body["mentions"], list)
        assert isinstance(body["sources"], list)

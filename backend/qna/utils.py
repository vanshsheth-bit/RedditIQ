import os
import json
import logging
from typing import Optional

import redis  # type: ignore

logger = logging.getLogger(__name__)


def get_redis_client() -> redis.Redis:
    url = os.getenv("REDIS_URL", "redis://localhost:6379/0")
    return redis.from_url(url, decode_responses=True)  # type: ignore


def normalize_query(q: str) -> str:
    q = (q or "").strip().lower()
    # collapse whitespace
    q = " ".join(q.split())
    return q


def cache_get(key: str) -> Optional[dict]:
    try:
        r = get_redis_client()
        val = r.get(key)
        if val is None:
            return None
        return json.loads(val)
    except Exception as e:  # pragma: no cover
        logger.warning("[cache] get failed key=%s err=%s", key, e)
        return None


def cache_set(key: str, value: dict, ttl_seconds: int) -> None:
    try:
        r = get_redis_client()
        r.setex(key, ttl_seconds, json.dumps(value))
    except Exception as e:  # pragma: no cover
        logger.warning("[cache] set failed key=%s err=%s", key, e)


def rate_limit_hit(user_id: int, limit: int, window_seconds: int) -> bool:
    """Increment and check if user exceeded limit within window.
    Returns True when limit exceeded.
    """
    try:
        r = get_redis_client()
        key = f"ratelimit:user:{user_id}:{window_seconds}"
        cnt = r.incr(key)
        if cnt == 1:
            r.expire(key, window_seconds)
        return cnt > limit
    except Exception as e:  # pragma: no cover
        logger.warning("[ratelimit] failed user=%s err=%s", user_id, e)
        return False


def rate_limit_allow(key: str, limit: int, window_seconds: int) -> bool:
    """Return True if the action is allowed, False if limit exceeded.
    Uses Redis INCR with expiry. Key should be namespaced.
    """
    try:
        r = get_redis_client()
        cnt = r.incr(key)
        if cnt == 1:
            r.expire(key, window_seconds)
        return cnt <= limit
    except Exception as e:  # pragma: no cover
        logger.warning("[ratelimit] allow failed key=%s err=%s", key, e)
        return True  # fail-open to avoid blocking


def reddit_global_allow(limit_per_minute: int = 60) -> bool:
    """Simple global limiter for Reddit API calls to reduce the chance of blocks.
    Defaults to 60 requests/min across the app.
    """
    return rate_limit_allow("ratelimit:reddit:global:60", limit_per_minute, 60)


# Token bucket limiter for Reddit pacing
def _now_ms() -> int:
    import time
    return int(time.time() * 1000)


def token_bucket_take(bucket: str, rate_per_sec: float, burst: int) -> bool:
    """Take one token from a token bucket in Redis. Returns True if allowed.
    bucket: name suffix, e.g., 'reddit'
    rate_per_sec: refill rate
    burst: bucket capacity
    """
    try:
        r = get_redis_client()
        key_tokens = f"rl:bucket:{bucket}:tokens"
        key_last = f"rl:bucket:{bucket}:last"
        pipe = r.pipeline()
        # Fetch current
        pipe.get(key_tokens)
        pipe.get(key_last)
        tokens_s, last_s = pipe.execute()
        tokens = float(tokens_s) if tokens_s is not None else float(burst)
        last = int(last_s) if last_s is not None else _now_ms()
        now = _now_ms()
        elapsed = max(0, now - last) / 1000.0
        # Refill
        tokens = min(float(burst), tokens + elapsed * rate_per_sec)
        allowed = tokens >= 1.0
        if allowed:
            tokens -= 1.0
        # Store
        pipe = r.pipeline()
        pipe.set(key_tokens, tokens)
        pipe.set(key_last, now)
        pipe.execute()
        return allowed
    except Exception as e:  # pragma: no cover
        logger.warning("[ratelimit] token_bucket_take failed bucket=%s err=%s", bucket, e)
        return True  # fail-open


# Circuit breaker helpers
def cb_is_open(name: str) -> bool:
    try:
        r = get_redis_client()
        return r.get(f"cb:{name}:open") is not None
    except Exception:  # pragma: no cover
        return False


def cb_open(name: str, ttl_seconds: int) -> None:
    try:
        r = get_redis_client()
        r.setex(f"cb:{name}:open", ttl_seconds, "1")
    except Exception as e:  # pragma: no cover
        logger.warning("[cb] open failed name=%s err=%s", name, e)


def cb_record_failure(name: str, threshold: int = 5, window_seconds: int = 300, open_seconds: int = 300) -> None:
    try:
        r = get_redis_client()
        key = f"cb:{name}:fail:{window_seconds}"
        cnt = r.incr(key)
        if cnt == 1:
            r.expire(key, window_seconds)
        if cnt >= threshold:
            cb_open(name, open_seconds)
            logger.warning("[cb] opening circuit for %s after %s failures", name, cnt)
    except Exception as e:  # pragma: no cover
        logger.warning("[cb] record_failure failed name=%s err=%s", name, e)


def cb_record_success(name: str) -> None:
    try:
        r = get_redis_client()
        r.delete(f"cb:{name}:fail:300")
    except Exception:
        pass


# Dedupe key (set-if-not-exists) for Celery scheduling
def set_if_not_exists(key: str, ttl_seconds: int) -> bool:
    try:
        r = get_redis_client()
        return r.set(key, "1", ex=ttl_seconds, nx=True) is True
    except Exception as e:  # pragma: no cover
        logger.warning("[redis] set_if_not_exists failed key=%s err=%s", key, e)
        return True

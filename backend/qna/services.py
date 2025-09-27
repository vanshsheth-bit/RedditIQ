import os
import logging
from typing import List, Dict, Any

import praw  # type: ignore
from prawcore.exceptions import OAuthException, ResponseException  # type: ignore
import time
from .utils import reddit_global_allow


logger = logging.getLogger(__name__)


class RedditClient:
    def __init__(self) -> None:
        client_id = os.getenv("REDDIT_CLIENT_ID")
        client_secret = os.getenv("REDDIT_CLIENT_SECRET")
        user_agent = os.getenv("REDDIT_USER_AGENT", "redditiq/0.1")
        if not client_id or not client_secret:
            raise RuntimeError("Missing Reddit OAuth credentials")
        logger.info(
            "[reddit] initializing client: has_client_id=%s has_client_secret=%s user_agent=%s",
            bool(client_id), bool(client_secret), user_agent,
        )
        self.reddit = praw.Reddit(
            client_id=client_id,
            client_secret=client_secret,
            user_agent=user_agent,
            check_for_async=False,
            requestor_kwargs={"timeout": 15},
        )
        # Ensure read-only application-only OAuth
        try:
            self.reddit.read_only = True
        except Exception:
            pass

    def search(self, query: str, threads_limit: int = 5, comments_limit: int = 10) -> List[Dict[str, Any]]:
        results: List[Dict[str, Any]] = []
        # Get subreddit handle
        try:
            subreddit = self.reddit.subreddit("all")
        except Exception as e:
            logger.error("[reddit] failed to get subreddit handle err=%s", e)
            raise

        # Retry with exponential backoff on transient errors (503, 429)
        attempts = 3
        backoff = 1.0
        # Global limiter to avoid hitting Reddit too aggressively
        if not reddit_global_allow(limit_per_minute=60):
            logger.warning("[reddit] global rate limit reached; skipping fetch for query='%s'", query)
            return results
        while True:
            try:
                search_iter = subreddit.search(query, limit=max(1, threads_limit), sort="relevance")
                break
            except (OAuthException, ResponseException) as e:
                status = getattr(getattr(e, 'response', None), 'status_code', None)
                if status in (429, 503) and attempts > 1:
                    logger.warning("[reddit] status=%s backing off %.1fs (remaining attempts=%s)", status, backoff, attempts-1)
                    time.sleep(backoff)
                    backoff *= 2
                    attempts -= 1
                    continue
                logger.error(
                    "[reddit] authorization/response failed status=%s detail=%s",
                    status, getattr(e, 'args', e),
                )
                raise
            except Exception as e:
                logger.error("[reddit] failed to initialize search err=%s", e)
                raise

        for submission in search_iter:
            try:
                submission.comment_sort = "top"
                submission.comments.replace_more(limit=0)
                comments = []
                for c in submission.comments[:max(0, comments_limit)]:
                    comments.append({
                        "body": getattr(c, "body", ""),
                        "score": int(getattr(c, "score", 0)),
                    })
                results.append({
                    "title": getattr(submission, "title", ""),
                    "url": f"https://www.reddit.com{submission.permalink}",
                    "score": int(getattr(submission, "score", 0)),
                    "comments": comments,
                })
            except Exception as e:
                logger.warning("[reddit] failed processing submission id=%s err=%s", getattr(submission, "id", "?"), e)
        return results


def reddit_search(query: str, threads_limit: int = 5, comments_limit: int = 10) -> List[Dict[str, Any]]:
    client = RedditClient()
    return client.search(query, threads_limit=threads_limit, comments_limit=comments_limit)

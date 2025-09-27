from __future__ import annotations

import logging
from celery import shared_task

from .models import Query
from . import ai

logger = logging.getLogger(__name__)


@shared_task(bind=True, max_retries=2, default_retry_delay=3)
def summarize_query(self, query_id: int, joined_text: str) -> None:
    try:
        out = ai.summarize(joined_text, timeout_s=18, retries=1)
        q = Query.objects.filter(id=query_id).first()
        if not q:
            return
        q.ai_summary = out.get("summary")
        q.ai_pros = out.get("pros") or []
        q.ai_sentiment = out.get("sentiment") or None
        q.save(update_fields=["ai_summary", "ai_pros", "ai_cons", "ai_sentiment"])
    except Exception as e:
        logger.warning("[celery] summarize_query failed, will retry: %s", e)
        raise self.retry(exc=e)

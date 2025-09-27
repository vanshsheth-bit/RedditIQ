import os
import time
import logging
from typing import Dict, Any, List

from openai import OpenAI  # type: ignore
from openai._exceptions import OpenAIError  # type: ignore


logger = logging.getLogger(__name__)


SYSTEM_PROMPT = (
    "You are a trusted product advisor who synthesizes Reddit community discussions into clear, actionable guidance. "
    "Your goal is to help a shopper quickly decide with confidence. "
    "Given thread titles and top comments, produce: a concise but rich summary that explains the overall trend, what to prioritize, "
    "and practical recommendations (what to choose, what to avoid, who each option suits). "
    "Also include crisp pros and cons distilled from real user experiences, and a sentiment breakdown (positive/neutral/negative) with integer percentages summing to 100. "
    "Be specific, avoid fluff, and write like a helpful salesperson who knows the market."
)


def _client() -> OpenAI:
    api_key = os.getenv("OPENAI_API_KEY")
    if not api_key:
        raise RuntimeError("Missing OPENAI_API_KEY")
    return OpenAI(api_key=api_key)


def summarize(text: str, *, timeout_s: int = 15, retries: int = 2) -> Dict[str, Any]:
    """Call OpenAI to summarize reddit content into structured fields.

    Returns dict with keys: summary, pros(list[str]), cons(list[str]), sentiment(dict).
    Raises on persistent failure.
    """
    prompt = (
        "You will receive concatenated Reddit thread titles and top comments. "
        "Return strictly JSON with keys: summary (string), pros (array of strings), cons (array of strings), "
        "sentiment (object with positive, neutral, negative integer percentages). "
        "Style and content requirements for summary: "
        "1) Explain the community trend and why. 2) Give practical buyer guidance: what to follow/avoid, key trade-offs. "
        "3) Call out who each recommendation is best for (e.g., students, gamers, travelers). 4) End with 1–2 concrete next steps. "
        "Keep it concise, specific, and avoid repetition. Use neutral, helpful tone.\n\n"
        f"CONTENT:\n{text[:12000]}"
    )

    last_err: Exception | None = None
    for attempt in range(retries + 1):
        try:
            client = _client()
            resp = client.chat.completions.create(
                model="gpt-4o-mini",
                messages=[
                    {"role": "system", "content": SYSTEM_PROMPT},
                    {"role": "user", "content": prompt},
                ],
                temperature=0.3,
                timeout=timeout_s,
                response_format={"type": "json_object"},
            )
            content = resp.choices[0].message.content or "{}"
            import json
            data = json.loads(content)
            # Normalize shapes
            pros = [str(p) for p in data.get("pros", [])][:8]
            cons = [str(c) for c in data.get("cons", [])][:8]
            sent = data.get("sentiment", {}) or {}
            out = {
                "summary": str(data.get("summary", ""))[:4000],
                "pros": pros,
                "cons": cons,
                "sentiment": {
                    "positive": int(sent.get("positive", 60)),
                    "neutral": int(sent.get("neutral", 25)),
                    "negative": int(sent.get("negative", 15)),
                },
            }
            return out
        except (OpenAIError, TimeoutError, Exception) as e:  # noqa: BLE001
            last_err = e
            logger.warning("[ai] summarize attempt %s failed: %s", attempt + 1, e)
            time.sleep(0.6)
    raise RuntimeError(f"summarize failed: {last_err}")


def extract_entities(text: str, *, timeout_s: int = 8, retries: int = 1) -> List[str]:
    """Extract salient entities/terms via OpenAI as a short list of strings."""
    prompt = (
        "Extract the most salient named entities and domain-specific terms from the text. "
        "Prioritize organizations, products, models, people, places, and key technical terms. "
        "Return strictly JSON with key 'entities' as an array of short strings (no duplicates).\n\n"
        f"TEXT:\n{text[:8000]}"
    )
    last_err: Exception | None = None
    for attempt in range(retries + 1):
        try:
            client = _client()
            resp = client.chat.completions.create(
                model="gpt-4o-mini",
                messages=[
                    {"role": "system", "content": "You extract entities and terms only and reply as JSON."},
                    {"role": "user", "content": prompt},
                ],
                temperature=0.1,
                timeout=timeout_s,
                response_format={"type": "json_object"},
            )
            content = resp.choices[0].message.content or "{}"
            import json
            data = json.loads(content)
            ents = [str(x)[:60] for x in data.get("entities", [])]
            # Dedupe while preserving order
            seen = set()
            out: List[str] = []
            for e in ents:
                el = e.lower().strip()
                if not el or el in seen:
                    continue
                seen.add(el)
                out.append(e.strip())
            return out[:15]
        except (OpenAIError, TimeoutError, Exception) as e:
            last_err = e
            time.sleep(0.4)
    logger.warning("[ai] extract_entities failed: %s", last_err)
    return []

"""Prompt construction and OpenAI-compatible LLM integration."""

import logging
from collections.abc import Iterator
from openai import OpenAI, OpenAIError

from config import Settings

logger = logging.getLogger(__name__)

TONE_INSTRUCTIONS: dict[str, str] = {
    "professional": (
        "Clear, polite, concise, and business-appropriate. "
        "Suitable for colleagues, managers, or clients."
    ),
    "friendly": (
        "Warm, approachable, and conversational while remaining respectful and clear."
    ),
    "formal": (
        "Elevated, courteous, and structured with traditional business etiquette. "
        "Avoid contractions and casual phrasing."
    ),
}


class LLMServiceError(Exception):
    """Raised when the upstream LLM API call fails or returns an empty response."""


def build_messages(email: str, tone: str) -> list[dict[str, str]]:
    """Build system and user messages for the Chat Completions API.

    Args:
        email: Validated email draft from the user.
        tone: Normalized tone ('professional', 'friendly', or 'formal').

    Returns:
        A list of role/content message dictionaries.
    """
    tone_guidance = TONE_INSTRUCTIONS[tone]

    system_prompt = (
        "You are an expert email editor. Your job is to rewrite the user's draft email "
        "in the requested tone while preserving all original facts, intent, and key details. "
        "Do not invent new facts, dates, or commitments. "
        "Return ONLY the rewritten email text—no commentary, no labels, and no markdown code fences."
    )

    user_prompt = (
        f"Target tone: {tone}\n"
        f"Tone guidelines: {tone_guidance}\n\n"
        f"Original email:\n{email}"
    )

    return [
        {"role": "system", "content": system_prompt},
        {"role": "user", "content": user_prompt},
    ]


def stream_rewrite_email_with_llm(
    email: str, tone: str, settings: Settings
) -> Iterator[str]:
    """Stream rewritten email text chunks from an OpenAI-compatible Chat Completions API.

    Args:
        email: Validated email draft.
        tone: Normalized target tone.
        settings: Server configuration containing API key, base URL, and model.

    Yields:
        Incremental text chunks as they arrive from the LLM.

    Raises:
        LLMServiceError: If the API call fails or yields no content.
    """
    client = OpenAI(
        api_key=settings.llm_api_key,
        base_url=settings.llm_base_url,
        timeout=30.0,
    )

    try:
        # Non-streaming completion API (commented out in favor of streaming):
        # response = client.chat.completions.create(
        #     model=settings.llm_model,
        #     messages=build_messages(email, tone),
        #     temperature=0.4,
        # )

        stream = client.chat.completions.create(
            model=settings.llm_model,
            messages=build_messages(email, tone),
            temperature=0.4,
            stream=True,
        )

        yielded_any = False
        for chunk in stream:
            choices = getattr(chunk, "choices", None) or []
            if not choices:
                continue
            delta = choices[0].delta
            if delta and delta.content:
                yielded_any = True
                yield delta.content

        if not yielded_any:
            raise LLMServiceError(
                "The AI model returned an empty response. Please try again."
            )
    except LLMServiceError:
        raise
    except OpenAIError as exc:
        logger.error("LLM API streaming error: %s", exc)
        raise LLMServiceError(
            "Unable to generate a response right now. Please try again."
        ) from exc
    except Exception as exc:
        logger.error("Unexpected error streaming from LLM API: %s", exc)
        raise LLMServiceError(
            "Unable to generate a response right now. Please try again."
        ) from exc

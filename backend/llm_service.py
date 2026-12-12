"""Prompt construction and OpenAI-compatible LLM integration."""

import logging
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


def rewrite_email_with_llm(email: str, tone: str, settings: Settings) -> str:
    """Call an OpenAI-compatible Chat Completions API to rewrite an email.

    Args:
        email: Validated email draft.
        tone: Normalized target tone.
        settings: Server configuration containing API key, base URL, and model.

    Returns:
        The rewritten email text.

    Raises:
        LLMServiceError: If the API call fails or returns no content.
    """
    client = OpenAI(
        api_key=settings.llm_api_key,
        base_url=settings.llm_base_url,
        timeout=30.0,
    )

    try:
        response = client.chat.completions.create(
            model=settings.llm_model,
            messages=build_messages(email, tone),
            temperature=0.4,
        )
    except OpenAIError as exc:
        logger.error("LLM API error: %s", exc)
        raise LLMServiceError(
            "Unable to generate a response right now. Please try again."
        ) from exc
    except Exception as exc:
        logger.error("Unexpected error calling LLM API: %s", exc)
        raise LLMServiceError(
            "Unable to generate a response right now. Please try again."
        ) from exc

    choices = getattr(response, "choices", None) or []
    if not choices or not choices[0].message or not choices[0].message.content:
        raise LLMServiceError("The AI model returned an empty response. Please try again.")

    return choices[0].message.content.strip()

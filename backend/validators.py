"""Input validation helpers for the AI Email Rewriter API."""

ALLOWED_TONES = ("professional", "friendly", "formal")
MAX_EMAIL_LENGTH = 5000


class ValidationError(Exception):
    """Raised when incoming request data fails validation."""


def validate_rewrite_request(payload: object) -> tuple[str, str]:
    """Validate and normalize the JSON payload for POST /api/rewrite.

    Args:
        payload: Parsed JSON body from the Flask request.

    Returns:
        A tuple of (cleaned_email, normalized_tone).

    Raises:
        ValidationError: If the payload is not a JSON object or fields are invalid.
    """
    if not isinstance(payload, dict):
        raise ValidationError(
            "Request body must be a valid JSON object with Content-Type: application/json."
        )

    email = payload.get("email")
    tone = payload.get("tone")

    if not isinstance(email, str):
        raise ValidationError("Field 'email' must be a string.")

    cleaned_email = email.strip()
    if not cleaned_email:
        raise ValidationError("Field 'email' cannot be empty.")

    if len(cleaned_email) > MAX_EMAIL_LENGTH:
        raise ValidationError(
            f"Field 'email' must be {MAX_EMAIL_LENGTH} characters or fewer."
        )

    if not isinstance(tone, str):
        raise ValidationError("Field 'tone' must be a string.")

    normalized_tone = tone.strip().lower()
    if normalized_tone not in ALLOWED_TONES:
        allowed = ", ".join(ALLOWED_TONES)
        raise ValidationError(f"Field 'tone' must be one of: {allowed}.")

    return cleaned_email, normalized_tone

"""Flask application entry point for the AI Email Rewriter API."""

import json
from flask import Flask, Response, jsonify, request, stream_with_context
from flask_cors import CORS

from config import ConfigError, get_frontend_origin, get_settings
from llm_service import LLMServiceError, stream_rewrite_email_with_llm
from validators import ValidationError, validate_rewrite_request

app = Flask(__name__)

# Allow our Next.js dev server (default: http://localhost:3000) to call /api/* routes.
CORS(app, resources={r"/api/*": {"origins": get_frontend_origin()}})


def format_sse(payload: dict) -> str:
    """Format a dictionary as a Server-Sent Events (SSE) data frame."""
    return f"data: {json.dumps(payload)}\n\n"


@app.get("/api/health")
def health_check():
    """Return a simple JSON payload confirming the API server is running."""
    return jsonify({
        "status": "ok",
        "message": "AI Email Rewriter API is running",
    }), 200


@app.post("/api/rewrite")
def rewrite_email():
    """Validate input and stream the rewritten email via Server-Sent Events (SSE)."""
    payload = request.get_json(silent=True)

    try:
        email, tone = validate_rewrite_request(payload)
    except ValidationError as exc:
        return jsonify({
            "error": "Validation error",
            "details": str(exc),
        }), 400

    try:
        settings = get_settings()
    except ConfigError as exc:
        return jsonify({
            "error": "Server configuration error",
            "details": str(exc),
        }), 500

    def generate():
        try:
            for chunk in stream_rewrite_email_with_llm(email, tone, settings):
                yield format_sse({"type": "delta", "content": chunk})
            yield format_sse({"type": "done", "tone": tone})
        except LLMServiceError as exc:
            yield format_sse({"type": "error", "details": str(exc)})

    return Response(
        stream_with_context(generate()),
        mimetype="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "X-Accel-Buffering": "no",
        },
    )


if __name__ == "__main__":
    app.run(host="127.0.0.1", port=5000, debug=True)

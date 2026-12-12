"""Flask application entry point for the AI Email Rewriter API."""

from flask import Flask, jsonify, request
from flask_cors import CORS

from config import ConfigError, get_frontend_origin, get_settings
from llm_service import LLMServiceError, rewrite_email_with_llm
from validators import ValidationError, validate_rewrite_request

app = Flask(__name__)

# Allow our Next.js dev server (default: http://localhost:3000) to call /api/* routes.
CORS(app, resources={r"/api/*": {"origins": get_frontend_origin()}})


@app.get("/api/health")
def health_check():
    """Return a simple JSON payload confirming the API server is running."""
    return jsonify({
        "status": "ok",
        "message": "AI Email Rewriter API is running",
    }), 200


@app.post("/api/rewrite")
def rewrite_email():
    """Validate input, call the LLM service, and return the rewritten email."""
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

    try:
        rewritten = rewrite_email_with_llm(email, tone, settings)
    except LLMServiceError as exc:
        return jsonify({
            "error": "AI service error",
            "details": str(exc),
        }), 502

    return jsonify({
        "rewritten_email": rewritten,
        "tone": tone,
    }), 200


if __name__ == "__main__":
    app.run(host="127.0.0.1", port=5000, debug=True)

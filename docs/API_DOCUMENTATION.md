# API Documentation

> **Status:** Planned specification (Step 1). Endpoints will be implemented and tested in Steps 2–4.

Base URL (local development): `http://localhost:5000`

---

## 1. Health Check

Verify that the Flask server is running and reachable.

- **Endpoint:** `GET /api/health`
- **Request Body:** None
- **Success Response (`200 OK`):**
  ```json
  {
    "status": "ok",
    "message": "AI Email Rewriter API is running"
  }
  ```

---

## 2. Rewrite Email

Rewrites an email draft in the requested tone.

- **Endpoint:** `POST /api/rewrite`
- **Headers:** `Content-Type: application/json`
- **Request Body:**
  ```json
  {
    "email": "hey can u send me the report asap??",
    "tone": "professional"
  }
  ```
  - `email` (`string`, required): Non-empty draft email text (max 5,000 characters).
  - `tone` (`string`, required): One of `"professional"`, `"friendly"`, or `"formal"`.

- **Success Response (`200 OK`):**
  ```json
  {
    "rewritten_email": "Hi,\n\nCould you please send me the report at your earliest convenience?\n\nThank you!",
    "tone": "professional"
  }
  ```

- **Validation Error (`400 Bad Request`):**
  ```json
  {
    "error": "Validation error",
    "details": "Tone must be one of: professional, friendly, formal."
  }
  ```

- **Upstream AI Error (`502 Bad Gateway`):**
  ```json
  {
    "error": "AI service error",
    "details": "Unable to generate a response right now. Please try again."
  }
  ```

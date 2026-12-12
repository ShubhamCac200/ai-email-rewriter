# Data Flow

> **Status:** Planned flow (Step 1). Will be updated with exact file and function names as we build.

## End-to-End Request Lifecycle

1. **User Input (Browser / Next.js)**
   - User types a draft email into the textarea and chooses a tone (`Professional`, `Friendly`, or `Formal`).
   - User clicks **Rewrite Email**.

2. **HTTP Request (Frontend -> Backend)**
   - Frontend disables the submit button and shows a loading indicator.
   - `fetch()` sends a `POST` request to `http://localhost:5000/api/rewrite` with `Content-Type: application/json` and JSON body `{ "email": "...", "tone": "..." }`.

3. **Request Parsing & Validation (Flask Backend)**
   - Flask receives the request and checks that the body is valid JSON.
   - `validators.py` checks that `email` is a non-empty string within length limits and `tone` is one of `professional`, `friendly`, or `formal`.
   - If invalid, Flask immediately returns `400 Bad Request` with a clear JSON error (saving an unnecessary AI API call).

4. **Prompt Construction & LLM Call (Flask -> LLM API)**
   - `llm_service.py` builds a system prompt (instructions for rewriting emails) and a user prompt (the chosen tone + original email).
   - The `openai` SDK sends an authenticated HTTPS request using `LLM_API_KEY` from `.env`.

5. **Response Handling (LLM API -> Flask -> Frontend)**
   - The LLM returns the rewritten text.
   - Flask wraps it in `{ "rewritten_email": "...", "tone": "..." }` with status `200 OK`.
   - Next.js parses the JSON, stops the loading indicator, and renders the rewritten email with a Copy button.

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

4. **Prompt Construction & Streaming LLM Call (Flask -> LLM API)**
   - `llm_service.py` (`stream_rewrite_email_with_llm`) builds the system and user prompts and calls `client.chat.completions.create(..., stream=True)`.
   - As each `ChatCompletionChunk` arrives from the LLM, it yields `delta.content` (ignoring empty/reasoning-only chunks).

5. **SSE Stream Handling (LLM API -> Flask -> Frontend)**
   - Flask wraps the generator in `Response(stream_with_context(generate()), mimetype="text/event-stream")` and emits `data: {"type": "delta", "content": "..."}\n\n` frames followed by `{"type": "done", "tone": "..."}`.
   - Next.js (`streamRewriteEmail` in `src/lib/api.ts`) reads `response.body.getReader()` with `TextDecoder`, parses each SSE `data:` frame, and appends chunks to `rewrittenEmail` state in real time.

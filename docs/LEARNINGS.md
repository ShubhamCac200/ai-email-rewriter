
---

## Step 4: Environment Config & Real LLM Integration

- **Environment Variables & `.env.example`:** Secrets (`LLM_API_KEY`) live in `backend/.env` (gitignored), while `.env.example` documents every required variable safely for anyone cloning the repo.
- **Typed Config (`@dataclass(frozen=True)`):** Grouping settings into an immutable `Settings` object avoids scattering `os.getenv(...)` calls across the codebase.
- **OpenAI-Compatible Pattern:** By passing both `api_key` and an optional `base_url` to `OpenAI(...)`, the exact same code works with OpenAI, Groq, OpenRouter, or a local Ollama server.
- **System vs. User Prompt Separation:** Putting strict editor rules in the `system` message and the user's draft + tone in the `user` message improves reliability and reduces unwanted AI chatter.
- **Safe Error Boundaries:** Upstream SDK exceptions (`OpenAIError`) are logged on the server and translated into a generic `502 Bad Gateway` JSON error so secrets and stack traces are never exposed to the browser.


---

## Step 5: Next.js + Tailwind CSS Frontend Setup

- **Next.js App Router (`src/app/`):** Organizes pages and layouts by folder structure (`page.tsx` renders `/`, `layout.tsx` wraps every page).
- **`NEXT_PUBLIC_` Environment Variables:** In Next.js, only variables prefixed with `NEXT_PUBLIC_` (like `NEXT_PUBLIC_API_URL`) are exposed to browser JavaScript. Non-prefixed variables stay server-only.
- **TypeScript + Tailwind CSS:** TypeScript catches mismatched API response shapes at compile time, while Tailwind provides utility classes (`p-4`, `rounded-lg`, `bg-slate-900`) without writing separate CSS files.

---

## Step 6: Frontend UI & Backend Integration

- **Client Components (`"use client"`):** In Next.js App Router, components are Server Components by default. Any component using React hooks (`useState`) or browser APIs (`fetch`, `navigator.clipboard`) must include `"use client"` at the top.
- **Dedicated API Client (`src/lib/api.ts`):** Keeping `fetch()` and JSON error parsing inside `rewriteEmail()` keeps UI components clean and focused on rendering.
- **Controlled Form Inputs:** Storing `email` and `tone` in React state makes it trivial to show a live character counter, disable the submit button when empty or loading, and preserve input if an error occurs.
- **UI State Machine:** `ResultCard` explicitly handles four states—empty, loading (skeleton), error (alert banner), and success (rewritten text + Copy button)—so the user is never left guessing what the app is doing.

---

## Streaming Update: Server-Sent Events (SSE)

- **End-to-End Streaming:** Every layer must stream without buffering: `stream=True` in the `openai` SDK, `Response(stream_with_context(...), mimetype="text/event-stream")` in Flask, and `response.body.getReader()` + `TextDecoder` in Next.js.
- **Why SSE (`text/event-stream`) Over Raw Text:** Wrapping chunks in JSON frames (`{"type": "delta" | "done" | "error"}`) lets the frontend cleanly separate email tokens from completion metadata and mid-stream errors.
- **Validate Before Streaming:** Input validation (`400`) and config checks (`500`) must run *before* returning `Response(...)`, because once streaming starts, HTTP `200` headers are already sent.
- **Handling Reasoning Models (`delta.content`):** Models like `openai/gpt-oss-20b` emit chunks with `delta.content = None` while reasoning; checking `if delta and delta.content:` ensures only final email text is streamed to the user.

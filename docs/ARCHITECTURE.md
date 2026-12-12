# Architecture

> **Status:** Initial design (Step 1). Updated as we implement each component.

## High-Level System Overview

The application uses a **two-tier client-server architecture** plus an external **LLM API**:

```text
+-------------------+       HTTP POST /api/rewrite       +---------------------+       HTTPS (API Key)       +------------------------+
|  Next.js Frontend |  ------------------------------->  |   Flask Backend     |  ------------------------->  | OpenAI-Compatible LLM  |
|  (localhost:3000) |  <-------------------------------  |   (localhost:5000)  |  <-------------------------  |         API            |
+-------------------+       JSON { rewritten_email }     +---------------------+     Completion Response      +------------------------+
```

## Component Responsibilities

### 1. Frontend (`frontend/` — Next.js + Tailwind CSS)
- Renders the user interface in the browser.
- Collects the raw email draft and selected tone (`professional`, `friendly`, `formal`).
- Sends an HTTP `POST` request to the Flask backend.
- Displays loading states, error messages, and the rewritten email with a copy-to-clipboard button.
- **Security boundary:** Never stores or accesses the LLM API key.

### 2. Backend (`backend/` — Python + Flask)
- Exposes a REST-style JSON API (`/api/health` and `/api/rewrite`).
- Enforces **CORS** so only the allowed frontend origin can make browser requests.
- Validates and sanitizes incoming JSON payloads before calling the AI.
- Loads secrets (`LLM_API_KEY`, `LLM_BASE_URL`, `LLM_MODEL`) from environment variables.
- Constructs the system and user prompts and calls the LLM API securely.

### 3. External AI Service (OpenAI-Compatible LLM API)
- Receives the structured prompt from Flask.
- Generates the rewritten email text and returns it to Flask.

## Key Architectural Decisions & Trade-offs

1. **Separate Flask Backend vs. Next.js API Routes Only**
   - *Choice:* Separate Python + Flask backend.
   - *Why:* Teaches true client-server separation, CORS, and Python AI ecosystem fundamentals (`openai` SDK, `python-dotenv`), which are standard in AI engineering.
   - *Trade-off:* Two servers must be started during local development, and CORS must be configured.

2. **Stateless Design (No Database in v1)**
   - *Choice:* No database initially.
   - *Why:* Keeps focus on HTTP, validation, prompt engineering, and frontend-backend integration before adding persistence complexity.

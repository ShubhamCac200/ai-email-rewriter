# AI Email Rewriter

A learning-first full-stack AI web application that rewrites rough email drafts into a chosen tone (**Professional**, **Friendly**, or **Formal**) using a **Next.js** frontend, a **Python + Flask** backend, and an **OpenAI-compatible LLM API**.

> **Status:** Complete (Version 1) — Backend, LLM integration, Next.js UI, and documentation verified.

## Tech Stack

- **Frontend:** Next.js 16 (App Router) + React 19 + TypeScript + Tailwind CSS
- **Backend:** Python 3.14 + Flask + Flask-CORS
- **AI Integration:** OpenAI-compatible Chat Completions API (`openai` Python SDK)
- **Database:** None (Version 1 is stateless)

## Documentation

- [Architecture](docs/ARCHITECTURE.md) — System design, frontend/backend split, and trade-offs
- [Project Structure](docs/PROJECT_STRUCTURE.md) — Directory layout and file responsibilities
- [API Documentation](docs/API_DOCUMENTATION.md) — Endpoint contracts, request/response schemas, and status codes
- [Data Flow](docs/DATA_FLOW.md) — Step-by-step trace of a user request
- [Learnings](docs/LEARNINGS.md) — Engineering concepts covered at each step
- [Debugging Guide](docs/DEBUGGING.md) — Common issues and how to fix them

## How to Run Locally (Windows PowerShell)

You need **two terminals**: one for the Flask backend (`localhost:5000`) and one for the Next.js frontend (`localhost:3000`).

### 1. Start the Flask Backend (Terminal 1)

```powershell
cd ai-email-rewriter\backend

# First-time setup (if venv does not exist yet):
# python -m venv venv
# .\venv\Scripts\pip.exe install -r requirements.txt
# Copy .env.example to .env and add your LLM_API_KEY, LLM_BASE_URL, LLM_MODEL

.\venv\Scripts\python.exe app.py
```

Verify it's running: open `http://127.0.0.1:5000/api/health` in your browser or run `Invoke-RestMethod http://127.0.0.1:5000/api/health`.

### 2. Start the Next.js Frontend (Terminal 2)

```powershell
cd ai-email-rewriter\frontend

# First-time setup (if .env.local does not exist yet):
# Copy .env.local.example to .env.local

npm run dev
```

*(If `npm run dev` picks up an older Node.js binary on Windows, run `"C:\Program Files\nodejs\node.exe" .\node_modules\next\dist\bin\next dev --port 3000`.)*

Open **`http://localhost:3000`** in your browser to use the AI Email Rewriter!

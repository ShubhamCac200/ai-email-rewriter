
### 6. `500 Server configuration error` on `POST /api/rewrite`
- **Symptom:** `/api/health` returns `200`, but `/api/rewrite` returns `500` saying `LLM_API_KEY is not configured`.
- **Cause:** `backend/.env` does not exist yet or `LLM_API_KEY` is still `your_api_key_here`.
- **Fix:** Copy `backend/.env.example` to `backend/.env`, paste your real API key, and restart `app.py`.

### 7. `502 AI service error`
- **Symptom:** `/api/rewrite` returns `502` with `"Unable to generate a response right now. Please try again."`
- **Cause:** Invalid API key, wrong `LLM_BASE_URL`, unsupported `LLM_MODEL` name, rate limit, or network timeout.
- **Fix:** Check the Flask terminal logs (`logger.error`) for the exact `OpenAIError` message from your provider.


## Frontend (Next.js & Node.js)

### 8. `You are using Node.js 20.7.0. For Next.js, Node.js version ">=20.9.0" is required.`
- **Symptom:** Running `npm run dev` prints an old Node.js version error even though `node --version` shows a newer version (like `v24.19.0`).
- **Cause:** Multiple `node.exe` or `npm.cmd` binaries exist in Windows `PATH` (e.g., `C:\Program Files\nodejs\` vs `C:\Users\<user>\nodejs\`), and `npm.cmd` resolves to the older one.
- **Fix:** Check `where.exe node` and `where.exe npm` in PowerShell, or run Next.js directly with `"C:\Program Files\nodejs\node.exe" .\node_modules\next\dist\bin\next dev`.

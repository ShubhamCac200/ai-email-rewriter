export type Tone = "professional" | "friendly" | "formal";

export interface RewriteResponse {
  rewritten_email: string;
  tone: Tone;
}

interface ApiErrorBody {
  error?: string;
  details?: string;
}

export class ApiError extends Error {
  status: number;

  constructor(message: string, status = 0) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") || "http://localhost:5000";

/**
 * Send an email draft and target tone to the Flask backend for rewriting.
 */
export async function rewriteEmail(
  email: string,
  tone: Tone
): Promise<RewriteResponse> {
  let response: Response;

  try {
    response = await fetch(`${API_BASE_URL}/api/rewrite`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ email, tone }),
    });
  } catch {
    throw new ApiError(
      `Cannot reach the backend server at ${API_BASE_URL}. Make sure Flask is running.`
    );
  }

  let data: (RewriteResponse & ApiErrorBody) | null = null;
  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok) {
    const message =
      data?.details || data?.error || `Request failed with status ${response.status}.`;
    throw new ApiError(message, response.status);
  }

  if (!data?.rewritten_email) {
    throw new ApiError("Server returned an unexpected empty response.", response.status);
  }

  return {
    rewritten_email: data.rewritten_email,
    tone: data.tone,
  };
}

export type Tone = "professional" | "friendly" | "formal";

export interface RewriteResponse {
  rewritten_email: string;
  tone: Tone;
}

interface ApiErrorBody {
  error?: string;
  details?: string;
}

type StreamEvent =
  | { type: "delta"; content: string }
  | { type: "done"; tone: Tone }
  | { type: "error"; details?: string };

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
 * Stream a rewritten email from the Flask SSE endpoint chunk-by-chunk.
 */
export async function streamRewriteEmail(
  email: string,
  tone: Tone,
  onChunk: (chunk: string) => void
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

  if (!response.ok) {
    let data: ApiErrorBody | null = null;
    try {
      data = await response.json();
    } catch {
      data = null;
    }
    const message =
      data?.details || data?.error || `Request failed with status ${response.status}.`;
    throw new ApiError(message, response.status);
  }

  if (!response.body) {
    throw new ApiError("Streaming is not supported in this browser.", response.status);
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  let fullText = "";
  let finalTone: Tone = tone;

  const processEventBlock = (block: string) => {
    const dataLine = block
      .split(/\r?\n/)
      .find((line) => line.startsWith("data: "));
    if (!dataLine) return;

    const event = JSON.parse(dataLine.slice(6)) as StreamEvent;
    if (event.type === "delta") {
      fullText += event.content;
      onChunk(event.content);
    } else if (event.type === "done") {
      finalTone = event.tone;
    } else if (event.type === "error") {
      throw new ApiError(event.details || "AI streaming error.", response.status);
    }
  };

  while (true) {
    const { value, done } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    const events = buffer.split(/\r?\n\r?\n/);
    buffer = events.pop() ?? "";

    for (const block of events) {
      if (block.trim()) {
        processEventBlock(block);
      }
    }
  }

  if (buffer.trim()) {
    processEventBlock(buffer);
  }

  if (!fullText) {
    throw new ApiError("Server returned an unexpected empty response.", response.status);
  }

  return {
    rewritten_email: fullText.trim(),
    tone: finalTone,
  };
}

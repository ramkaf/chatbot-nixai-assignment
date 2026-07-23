import type { Conversation, Message } from "@/types";

// Base URL of the chat backend. Configure via NEXT_PUBLIC_API_BASE_URL in .env.local.
// Falls back to http://localhost:3000 (the address used in the examples this UI was built against).
export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL?.replace(/\/$/, "") || "http://localhost:3000";

async function handle<T>(res: Response): Promise<T> {
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`${res.status} ${res.statusText}${text ? ` - ${text}` : ""}`);
  }
  // Some endpoints (delete) may return no body.
  const text = await res.text();
  return (text ? JSON.parse(text) : undefined) as T;
}

export async function listConversations(): Promise<Conversation[]> {
  const res = await fetch(`${API_BASE_URL}/conversations`, { cache: "no-store" });
  const data = await handle<{ conversations: Conversation[] }>(res);
  return data.conversations ?? [];
}

export async function createConversation(): Promise<Conversation> {
  const res = await fetch(`${API_BASE_URL}/conversations`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({}),
  });
  return handle<Conversation>(res);
}

export async function deleteConversation(id: string): Promise<void> {
  const res = await fetch(`${API_BASE_URL}/conversations/${id}`, {
    method: "DELETE",
  });
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`${res.status} ${res.statusText}${text ? ` - ${text}` : ""}`);
  }
}

export async function getMessages(conversationId: string): Promise<Message[]> {
  const res = await fetch(`${API_BASE_URL}/conversations/${conversationId}/messages`, {
    cache: "no-store",
  });
  const data = await handle<{ messages: Message[] }>(res);
  return data.messages ?? [];
}

/**
 * Streams an assistant reply for `prompt` via POST /chat, which responds with
 * a Server-Sent Events stream. Handles two possible framings gracefully:
 *  - Proper SSE framing ("data: <chunk>\n\n" events)
 *  - Plain chunked text with no "data:" prefix
 * `onDelta` is called with each new piece of text as it arrives.
 */
export async function streamChat(
  conversationId: string,
  prompt: string,
  onDelta: (delta: string) => void,
  signal?: AbortSignal
): Promise<void> {
  const res = await fetch(`${API_BASE_URL}/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ conversationId, prompt }),
    signal,
  });

  if (!res.ok || !res.body) {
    const text = await res.text().catch(() => "");
    throw new Error(`${res.status} ${res.statusText}${text ? ` - ${text}` : ""}`);
  }

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  let mode: "unknown" | "sse" | "raw" = "unknown";

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    const chunk = decoder.decode(value, { stream: true });
    buffer += chunk;

    if (mode === "unknown" && buffer.trim().length > 0) {
      mode = /^data:|^event:/m.test(buffer) ? "sse" : "raw";
    }

    if (mode === "raw") {
      if (buffer) {
        onDelta(buffer);
        buffer = "";
      }
      continue;
    }

    if (mode === "sse") {
      // Process complete lines, keep the last partial line in the buffer.
      const lines = buffer.split("\n");
      buffer = lines.pop() ?? "";

      for (const line of lines) {
        if (line.startsWith("data:")) {
          const data = line.slice(5).replace(/^ /, "");
          if (data === "[DONE]") continue;
          onDelta(data);
        }
        // lines starting with "event:", "id:", ":" (comments), or blank
        // lines (event separators) are ignored.
      }
    }
  }

  // Flush any trailing partial content.
  if (buffer) {
    if (mode === "sse") {
      if (buffer.startsWith("data:")) {
        const data = buffer.slice(5).replace(/^ /, "");
        if (data && data !== "[DONE]") onDelta(data);
      }
    } else {
      onDelta(buffer);
    }
  }
}

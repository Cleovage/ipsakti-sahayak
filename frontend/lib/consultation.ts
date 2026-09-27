import type {
  AskResponse,
  Citation,
  Health,
  Language,
  StreamEvent,
  Turn,
} from "./types";

export const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export function buildHistory(turns: Turn[]) {
  return turns.slice(-4).flatMap((turn) => [
    { role: "user", text: turn.q },
    ...(turn.a ? [{ role: "assistant", text: turn.a.answer_en }] : []),
  ]);
}

export async function fetchHealth(): Promise<Health> {
  const response = await fetch(`${API_BASE}/health`);
  if (!response.ok) throw new Error(`Health check returned ${response.status}`);
  return response.json() as Promise<Health>;
}

export async function fetchCitation(citeKey: string): Promise<Citation | null> {
  const response = await fetch(`${API_BASE}/clauses/${encodeURIComponent(citeKey)}`);
  if (!response.ok) return null;
  return response.json() as Promise<Citation>;
}

export function refusalResponse(question: string, lang: Language): AskResponse {
  return {
    question,
    lang,
    mode: "offline-extractive",
    answer_en:
      "I cannot answer this from the available provisions. Please consult the Ministry of Ayush or a legal professional.",
    answer_hi: null,
    citations: [],
    dropped_sentences: 0,
    latency_ms: 0,
  };
}

export async function streamConsultation(
  question: string,
  lang: Language,
  history: ReturnType<typeof buildHistory>,
  onEvent: (event: StreamEvent) => void,
): Promise<void> {
  const response = await fetch(`${API_BASE}/ask/stream`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ question, lang, history }),
  });
  if (!response.ok) throw new Error(`Backend returned ${response.status}`);

  const reader = response.body?.getReader();
  if (!reader) throw new Error("no stream body");

  const decoder = new TextDecoder();
  let buffer = "";
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split("\n");
    buffer = lines.pop() ?? "";
    emitSseLines(lines, onEvent);
  }
  if (buffer.trim()) emitSseLines([buffer], onEvent);
}

function emitSseLines(lines: string[], onEvent: (event: StreamEvent) => void) {
  for (const line of lines) {
    if (!line.startsWith("data:")) continue;
    try {
      onEvent(JSON.parse(line.slice(5).trim()) as StreamEvent);
    } catch {
      // An incomplete event is ignored; the stream's next chunk may complete it.
    }
  }
}

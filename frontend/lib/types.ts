export type Language = "en" | "hi";

export type Citation = {
  cite_key: string;
  jurisdiction: string;
  source: string;
  clause_ref: string;
  title: string;
  text: string;
  note?: string;
  keywords?: string[];
  abridged?: boolean;
  source_url?: string;
  source_published_date?: string;
  last_verified_date?: string;
  text_status?: string;
  authority_level?: string;
  status_note?: string;
  related_keys?: string[];
};

export type AskResponse = {
  question: string;
  lang: string;
  mode: string;
  answer_en: string;
  answer_hi: string | null;
  citations: Citation[];
  dropped_sentences: number;
  latency_ms: number;
  cached?: boolean;
};

export type Health = {
  status: string;
  clauses: number;
  index_ready: boolean;
  llm: boolean;
  mode: string;
  model: string | null;
};

export type Turn = { q: string; lang: Language; a: AskResponse | null };

export type StreamDeltaEvent = { t: "delta"; v: string };
export type StreamFinalEvent = { t: "final" } & AskResponse;
export type StreamRefusedEvent = { t: "refused" };
export type StreamEvent = StreamDeltaEvent | StreamFinalEvent | StreamRefusedEvent;

export type ConsultationPrompt = {
  eyebrow: string;
  label: string;
  question: string;
};

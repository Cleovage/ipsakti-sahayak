"use client";

import { FormEvent, useEffect, useRef, useState } from "react";

const API = "http://localhost:8000";

type Citation = {
  cite_key: string;
  jurisdiction: string;
  source: string;
  clause_ref: string;
  title: string;
  text: string;
};

type AskResponse = {
  question: string;
  lang: string;
  mode: string;
  answer_en: string;
  answer_hi: string | null;
  citations: Citation[];
  dropped_sentences: number;
  latency_ms: number;
};

type Health = {
  status: string;
  clauses: number;
  index_ready: boolean;
  llm: boolean;
  mode: string;
};

// Render answer text with [KEY] citations as interactive chips
function AnswerText({ text, onCite }: { text: string; onCite: (k: string) => void }) {
  const parts = text.split(/(\[[A-Z0-9-]+\])/g);
  return (
    <p className="leading-relaxed whitespace-pre-wrap">
      {parts.map((p, i) => {
        const m = p.match(/^\[([A-Z0-9-]+)\]$/);
        if (m) {
          return (
            <button
              key={i}
              onClick={() => onCite(m[1])}
              className="mx-0.5 rounded bg-indigo-100 px-1.5 py-0.5 font-mono text-[0.75em] text-indigo-700 hover:bg-indigo-200"
              title={`Show ${m[1]}`}
            >
              {m[1]}
            </button>
          );
        }
        return <span key={i}>{p}</span>;
      })}
    </p>
  );
}

export default function Home() {
  const [question, setQuestion] = useState("");
  const [lang, setLang] = useState<"en" | "hi">("en");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<AskResponse | null>(null);
  const [health, setHealth] = useState<Health | null>(null);
  const [listening, setListening] = useState(false);
  const answerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetch(`${API}/health`)
      .then((r) => r.json())
      .then(setHealth)
      .catch(() => setHealth(null));
  }, []);

  function speak(text: string, langTag: string) {
    if (typeof window === "undefined" || !window.speechSynthesis) return;
    const u = new SpeechSynthesisUtterance(text.replace(/\[[A-Z0-9-]+\]/g, ""));
    u.lang = langTag;
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(u);
  }

  function startVoice() {
    const w = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionLike;
      webkitSpeechRecognition?: new () => SpeechRecognitionLike;
    };
    const SR = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!SR) {
      setError("Voice input is not supported in this browser.");
      return;
    }
    const rec = new SR();
    rec.lang = lang === "hi" ? "hi-IN" : "en-IN";
    rec.interimResults = false;
    rec.onresult = (e: any) => {
      const t = e.results[0][0].transcript as string;
      setQuestion(t);
      setListening(false);
    };
    rec.onerror = () => setListening(false);
    rec.onend = () => setListening(false);
    setListening(true);
    rec.start();
  }

  async function ask(e: FormEvent) {
    e.preventDefault();
    if (!question.trim()) return;
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const r = await fetch(`${API}/ask`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question, lang }),
      });
      if (!r.ok) throw new Error(`Backend returned ${r.status}`);
      const data: AskResponse = await r.json();
      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Request failed");
    } finally {
      setLoading(false);
    }
  }

  const citeMap = new Map((result?.citations ?? []).map((c) => [c.cite_key, c]));
  function focusCitation(k: string) {
    const el = document.getElementById(`cite-${k}`);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "center" });
      el.classList.add("ring-2", "ring-indigo-400");
      setTimeout(() => el.classList.remove("ring-2", "ring-indigo-400"), 1500);
    }
  }

  return (
    <main className="mx-auto max-w-3xl px-4 py-8">
      {/* Header */}
      <header className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            IP-SAKTI Sahayak
          </h1>
          <p className="text-sm text-slate-500">
            Ayurveda IP &amp; regulatory guidance — every claim cited to a
            provision
          </p>
        </div>
        {health && (
          <div className="flex items-center gap-2 text-xs">
            <span className="rounded-full bg-emerald-100 px-2.5 py-1 font-medium text-emerald-800">
              {health.clauses} provisions
            </span>
            <span
              className={`rounded-full px-2.5 py-1 font-medium ${
                health.llm
                  ? "bg-indigo-100 text-indigo-800"
                  : "bg-amber-100 text-amber-800"
              }`}
            >
              {health.llm ? "LLM mode" : "Offline extractive"}
            </span>
          </div>
        )}
      </header>

      {/* Ask form */}
      <form onSubmit={ask} className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <textarea
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder={
            lang === "hi"
              ? "अपना प्रश्न पूछें… जैसे: क्या मुझे अश्वगंधा पेटेंट के लिए NBA की स्वीकृति चाहिए?"
              : "Ask anything about Ayurveda IP… e.g. Do I need NBA approval to patent an Ashwagandha formulation?"
          }
          rows={3}
          className="w-full resize-none rounded-lg border border-slate-200 p-3 text-sm focus:border-indigo-400 focus:outline-none"
        />
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <div className="flex rounded-lg border border-slate-200 p-0.5 text-xs">
            <button
              type="button"
              onClick={() => setLang("en")}
              className={`rounded-md px-3 py-1.5 font-medium ${
                lang === "en" ? "bg-slate-900 text-white" : "text-slate-600"
              }`}
            >EN</button>
            <button
              type="button"
              onClick={() => setLang("hi")}
              className={`rounded-md px-3 py-1.5 font-medium ${
                lang === "hi" ? "bg-slate-900 text-white" : "text-slate-600"
              }`}
            >हिं</button>
          </div>
          <button
            type="button"
            onClick={startVoice}
            className={`rounded-lg border px-3 py-1.5 text-xs font-medium ${
              listening
                ? "animate-pulse border-red-300 bg-red-50 text-red-700"
                : "border-slate-200 text-slate-600 hover:bg-slate-50"
            }`}
          >
            {listening ? "● Listening…" : "🎤 Voice"}
          </button>
          <button
            type="submit"
            disabled={loading || !question.trim()}
            className="ml-auto rounded-lg bg-indigo-600 px-5 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-40"
          >
            {loading ? "Searching provisions…" : "Ask"}
          </button>
        </div>
      </form>

      {/* Error */}
      {error && (
        <div className="mt-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {error} — is the backend running on port 8000?
        </div>
      )}

      {/* Result */}
      {result && (
        <section ref={answerRef} className="mt-6 space-y-4">
          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="mb-2 flex items-center justify-between text-xs text-slate-400">
              <span>
                Mode: <b className="text-slate-600">{result.mode}</b>
              </span>
              <span>{result.latency_ms} ms · {result.dropped_sentences} uncited sentences dropped</span>
            </div>
            {lang === "hi" && result.answer_hi ? (
              <>
                <div className="mb-4 border-l-4 border-indigo-300 pl-3">
                  <div className="mb-1 text-xs font-semibold uppercase text-slate-400">हिंदी उत्तर</div>
                  <AnswerText text={result.answer_hi} onCite={focusCitation} />
                </div>
                <div className="pl-3">
                  <div className="mb-1 text-xs font-semibold uppercase text-slate-400">English answer</div>
                  <AnswerText text={result.answer_en} onCite={focusCitation} />
                </div>
              </>
            ) : (
              <AnswerText text={result.answer_en} onCite={focusCitation} />
            )}
            <div className="mt-3 flex gap-2">
              <button
                onClick={() => speak(result.answer_hi ?? result.answer_en, lang === "hi" ? "hi-IN" : "en-IN")}
                className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50"
              >
                🔊 Speak answer
              </button>
            </div>
          </div>

          {/* Citations */}
          {result.citations.length > 0 && (
            <div>
              <h2 className="mb-2 text-sm font-semibold text-slate-700">
                Sources ({result.citations.length})
              </h2>
              <div className="space-y-2">
                {result.citations.map((c) => (
                  <div
                    key={c.cite_key}
                    id={`cite-${c.cite_key}`}
                    className="rounded-lg border border-slate-200 bg-white p-3 shadow-sm transition-shadow"
                  >
                    <div className="mb-1 flex flex-wrap items-center gap-2 text-xs">
                      <span className="font-mono font-semibold text-indigo-700">{c.cite_key}</span>
                      <span
                        className={`rounded px-1.5 py-0.5 font-semibold ${
                          c.jurisdiction === "INT"
                            ? "bg-sky-100 text-sky-800"
                            : "bg-teal-100 text-teal-800"
                        }`}
                      >
                        {c.jurisdiction === "INT" ? "International" : "India"}
                      </span>
                      <span className="text-slate-400">
                        {c.source} · {c.clause_ref}
                      </span>
                    </div>
                    <div className="text-sm font-medium text-slate-800">{c.title}</div>
                    <p className="mt-1 text-xs leading-relaxed text-slate-500">{c.text}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>
      )}

      <footer className="mt-10 border-t border-slate-200 pt-4 text-center text-xs text-slate-400">
        Not legal advice — demo corpus of abridged provisions · SIH 2026 · PS SIH26045
      </footer>
    </main>
  );
}

type SpeechRecognitionLike = {
  lang: string;
  interimResults: boolean;
  onresult: ((e: any) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
};

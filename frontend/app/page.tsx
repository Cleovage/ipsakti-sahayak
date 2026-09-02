"use client";

import { FormEvent, useEffect, useRef, useState } from "react";

const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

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

function AnswerText({ text, onCite }: { text: string; onCite: (k: string) => void }) {
  const parts = text.split(/(\[[A-Z0-9-]+\])/g);
  return (
    <p className="leading-relaxed text-[15px] text-slate-100/90 text-wrap-pretty">
      {parts.map((p, i) => {
        const m = p.match(/^\[([A-Z0-9-]+)\]$/);
        if (m) {
          return (
            <button
              key={i}
              onClick={() => onCite(m[1])}
              className="mx-0.5 -my-0.5 inline-flex items-center rounded-md border border-emerald-300/20 bg-emerald-300/10 px-1.5 py-0.5 font-mono2 text-[0.72em] font-medium text-emerald-200 transition-[transform,background-color,border-color] duration-200 hover:-translate-y-px hover:bg-emerald-300/20 active:scale-95"
              title={`Show source ${m[1]}`}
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
      setQuestion(e.results[0][0].transcript as string);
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

  function focusCitation(k: string) {
    const el = document.getElementById(`cite-${k}`);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "center" });
      el.classList.add("cited-flash");
      setTimeout(() => el.classList.remove("cited-flash"), 2900);
    }
  }

  return (
    <main id="main-content" className="mx-auto max-w-3xl px-5 py-10 sm:py-14">
      {/* ——— Brand ——— */}
      <header className="fade-up mb-10 flex flex-wrap items-end justify-between gap-5" style={{ animationDelay: "0ms" }}>
        <div>
          <div className="mb-3 flex items-center gap-2.5">
            <span className="grid size-9 place-items-center rounded-xl border border-emerald-300/25 bg-emerald-300/10 text-lg" aria-hidden="true">🌿</span>
            <span className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1 font-mono2 text-[10px] font-medium uppercase tracking-[0.14em] text-slate-400">
              SIH 2026 · PS 26045
            </span>
          </div>
          <h1 className="font-display text-[34px] font-bold leading-[1.04] sm:text-[42px]">
            IP-SAKTI <span className="text-emerald-300">Sahayak</span>
          </h1>
          <p className="mt-2.5 max-w-md text-[13.5px] leading-relaxed text-slate-400 text-wrap-pretty">
            Ayurveda IP &amp; regulatory guidance, cited to the provision. Indian law and international law, kept distinct.
          </p>
        </div>

        {health && (
          <div className="flex flex-col items-end gap-1.5" title="Live backend status">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-300/20 bg-emerald-300/[0.07] px-3 py-1.5 text-[11px] font-medium text-emerald-200">
              <span className="relative flex size-1.5">
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-300 opacity-60" />
                <span className="relative inline-flex size-1.5 rounded-full bg-emerald-300" />
              </span>
              {health.clauses} provisions indexed
            </span>
            <span className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] font-medium ${
              health.llm
                ? "border-indigo-300/25 bg-indigo-300/[0.08] text-indigo-200"
                : "border-amber-300/20 bg-amber-300/[0.07] text-amber-200"
            }`}>
              {health.llm ? "LLM composed" : "Offline · extractive"}
            </span>
          </div>
        )}
      </header>

      {/* ——— Ask console ——— */}
      <form onSubmit={ask} className="glass console fade-up rounded-2xl p-4 transition-shadow duration-300 sm:p-5" style={{ animationDelay: "90ms" }}>
        <label htmlFor="q" className="sr-only">Your question</label>
        <textarea
          id="q"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder={
            lang === "hi"
              ? "अपना प्रश्न पूछें… जैसे: क्या मुझे अश्वगंधा पेटेंट के लिए NBA की स्वीकृति चाहिए?"
              : "Ask anything about protecting an Ayurvedic product… e.g. Do I need NBA approval to patent an Ashwagandha formulation?"
          }
          rows={3}
          className="w-full resize-none bg-transparent text-[15px] leading-relaxed text-slate-100 placeholder:text-slate-500 focus:outline-none"
        />
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <div className="flex rounded-xl border border-white/10 bg-white/[0.03] p-1" role="group" aria-label="Language">
            {(["en", "hi"] as const).map((l) => (
              <button
                key={l}
                type="button"
                onClick={() => setLang(l)}
                aria-pressed={lang === l}
                className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors duration-200 ${
                  lang === l ? "bg-emerald-300/15 text-emerald-200" : "text-slate-400 hover:text-slate-200"
                }`}
              >
                {l === "en" ? "EN" : "हिं"}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={startVoice}
            aria-label="Voice input"
            className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-medium transition-[transform,background-color] duration-200 active:scale-95 ${
              listening
                ? "border-rose-300/30 bg-rose-300/10 text-rose-200"
                : "border-white/10 bg-white/[0.03] text-slate-300 hover:bg-white/[0.07]"
            }`}
          >
            <span aria-hidden="true">{listening ? "●" : "🎤"}</span>
            {listening ? "Listening…" : "Voice"}
          </button>
          <button
            type="submit"
            disabled={loading || !question.trim()}
            className="ml-auto inline-flex items-center gap-2 rounded-xl bg-emerald-300 px-5 py-2 text-xs font-bold text-emerald-950 shadow-[0_4px_24px_rgba(110,231,183,0.25)] transition-[transform,box-shadow] duration-200 hover:shadow-[0_4px_32px_rgba(110,231,183,0.4)] active:scale-95 disabled:pointer-events-none disabled:opacity-30"
          >
            {loading ? "Consulting provisions…" : "Ask"}
            <svg width="12" height="12" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <path d="M2 8h11M9 4l4 4-4 4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        </div>
      </form>

      {/* ——— Error ——— */}
      {error && (
        <div role="alert" className="fade-up mt-5 rounded-2xl border border-rose-300/20 bg-rose-300/[0.06] p-4 text-sm text-rose-200">
          {error} — is the backend running on port 8000?
        </div>
      )}

      {/* ——— Loading ——— */}
      {loading && (
        <div className="mt-7 space-y-3" aria-label="Loading answer">
          <div className="shimmer h-4 w-2/3 rounded-md opacity-70" />
          <div className="shimmer h-4 w-full rounded-md opacity-70" />
          <div className="shimmer h-4 w-5/6 rounded-md opacity-70" />
          <div className="shimmer h-20 w-full rounded-xl opacity-40" />
        </div>
      )}

      {/* ——— Answer ——— */}
      {result && !loading && (
        <section className="mt-7 space-y-6" aria-label="Answer">
          <div className="glass-deep fade-up rounded-2xl p-5 sm:p-6" style={{ animationDelay: "60ms" }}>
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
              <span className="inline-flex items-center gap-1.5">
                <span className="size-1 rounded-full bg-emerald-300" />
                {result.mode === "llm" ? "LLM-composed · audited" : "Extractive · audited"}
              </span>
              <span className="font-mono2 tabular-nums">
                {result.latency_ms} ms · {result.dropped_sentences} uncited claim{result.dropped_sentences === 1 ? "" : "s"} dropped
              </span>
            </div>

            {lang === "hi" && result.answer_hi ? (
              <>
                <div lang="hi" className="mb-5 rounded-xl border border-white/[0.06] bg-white/[0.02] p-4">
                  <div className="mb-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-500">हिंदी उत्तर</div>
                  <AnswerText text={result.answer_hi} onCite={focusCitation} />
                </div>
                <div>
                  <div className="mb-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-500">English answer</div>
                  <AnswerText text={result.answer_en} onCite={focusCitation} />
                </div>
              </>
            ) : (
              <AnswerText text={result.answer_en} onCite={focusCitation} />
            )}

            <div className="mt-5">
              <button
                onClick={() => speak(result.answer_hi ?? result.answer_en, lang === "hi" ? "hi-IN" : "en-IN")}
                className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-2 text-xs font-medium text-slate-300 transition-[transform,background-color] duration-200 hover:bg-white/[0.07] active:scale-95"
              >
                <span aria-hidden="true">🔊</span> Speak answer
              </button>
            </div>
          </div>

          {/* ——— Sources ——— */}
          {result.citations.length > 0 && (
            <div className="fade-up" style={{ animationDelay: "180ms" }}>
              <h2 className="mb-3 flex items-center gap-2.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-400">
                Sources
                <span className="rounded-full border border-white/10 bg-white/[0.04] px-2 py-0.5 font-mono2 text-[10px] tabular-nums text-slate-400">
                  {result.citations.length}
                </span>
              </h2>
              <div className="space-y-2.5">
                {result.citations.map((c, i) => (
                  <div
                    key={c.cite_key}
                    id={`cite-${c.cite_key}`}
                    className={`glass fade-up rounded-xl p-4 transition-shadow duration-300 ${i < 5 ? "" : "opacity-90"}`}
                    style={{ animationDelay: `${240 + i * 70}ms` }}
                  >
                    <div className="mb-1.5 flex flex-wrap items-center gap-2">
                      <span className="font-mono2 text-[11px] font-semibold text-emerald-300">{c.cite_key}</span>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                          c.jurisdiction === "INT"
                            ? "border border-sky-300/25 bg-sky-300/10 text-sky-200"
                            : "border border-emerald-300/25 bg-emerald-300/10 text-emerald-200"
                        }`}
                      >
                        {c.jurisdiction === "INT" ? "International" : "India"}
                      </span>
                      <span className="text-[11px] text-slate-500">
                        {c.source} · {c.clause_ref}
                      </span>
                    </div>
                    <div className="text-sm font-medium text-slate-200">{c.title}</div>
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-400 text-wrap-pretty">{c.text}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>
      )}

      <footer className="mt-14 border-t border-white/[0.06] pt-5 text-center text-[11px] leading-relaxed text-slate-500">
        Not legal advice — demo corpus of abridged provisions · Ministry of Ayush · Smart India Hackathon 2026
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

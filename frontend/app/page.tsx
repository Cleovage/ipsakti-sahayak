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
  model: string | null;
};

type Turn = { q: string; lang: "en" | "hi"; a: AskResponse | null };

const STARTERS: Record<"en" | "hi", { label: string; q: string }[]> = {
  en: [
    { label: "Patent an Ashwagandha tablet", q: "Do I need NBA approval to patent a new Ashwagandha tablet formulation?" },
    { label: "Classical formulation rights", q: "Can I patent a classical Ayurvedic formulation as such?" },
    { label: "Filing abroad via PCT", q: "What must I disclose when filing this patent abroad via PCT?" },
    { label: "Brand my Ayurvedic product", q: "How do I protect the brand name of my Ayurvedic product?" },
  ],
  hi: [
    { label: "अश्वगंधा पेटेंट", q: "क्या मुझे अश्वगंधा पेटेंट के लिए NBA की स्वीकृति चाहिए?" },
    { label: "विदेश में फाइलिंग", q: "PCT के माध्यम से विदेश में पेटेंट कैसे दायर करें?" },
  ],
};

function CiteChip({ k, onCite }: { k: string; onCite: (k: string) => void }) {
  return (
    <button
      onClick={() => onCite(k)}
      className="cite-chip mx-0.5 -my-0.5 inline-flex items-center rounded-md border border-emerald-300/20 bg-emerald-300/10 px-1.5 py-0.5 font-mono2 text-[0.7em] font-medium text-emerald-200 hover:bg-emerald-300/20 active:scale-95"
      title={`Show source ${k}`}
    >
      {k}
    </button>
  );
}

function AnswerText({ text, onCite }: { text: string; onCite: (k: string) => void }) {
  const parts = text.split(/(\[[A-Z0-9-]+\])/g);
  return (
    <p className="leading-relaxed text-[15px] text-slate-100/90 text-wrap-pretty">
      {parts.map((p, i) => {
        const m = p.match(/^\[([A-Z0-9-]+)\]$/);
        if (m) return <CiteChip key={i} k={m[1]} onCite={onCite} />;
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
  const [turns, setTurns] = useState<Turn[]>([]);
  const [health, setHealth] = useState<Health | null>(null);
  const [listening, setListening] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [preview, setPreview] = useState("");

  const riverRef = useRef<HTMLDivElement>(null);
  const consoleRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    fetch(`${API}/health`).then((r) => r.json()).then(setHealth).catch(() => setHealth(null));
  }, []);

  // elapsed timer while the model thinks
  useEffect(() => {
    if (!loading) return;
    setElapsed(0);
    const t = setInterval(() => setElapsed((e) => e + 1), 1000);
    return () => clearInterval(t);
  }, [loading]);

  // keep the river pinned to the newest message
  useEffect(() => {
    riverRef.current?.scrollTo({ top: riverRef.current.scrollHeight, behavior: "smooth" });
  }, [turns, loading]);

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

  async function ask(qText?: string) {
    const q = (qText ?? question).trim();
    if (!q || loading) return;
    setLoading(true);
    setError(null);
    // turn enters the river immediately; preview streams into it
    const history = turns.slice(-4).flatMap((t) => [
      { role: "user", text: t.q },
      ...(t.a ? [{ role: "assistant", text: t.a.answer_en }] : []),
    ]);
    setTurns((t) => [...t, { q, lang, a: null }]);
    setQuestion("");
    setPreview("");
    try {
      const res = await fetch(`${API}/ask/stream`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: q, lang, history }),
      });
      if (!res.ok) throw new Error(`Backend returned ${res.status}`);
      const reader = res.body?.getReader();
      if (!reader) throw new Error("no stream body");
      const decoder = new TextDecoder();
      let buf = "";
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        buf += decoder.decode(value, { stream: true });
        const lines = buf.split("\n");
        buf = lines.pop() ?? "";
        for (const line of lines) {
          if (!line.startsWith("data:")) continue;
          try {
            const ev = JSON.parse(line.slice(5).trim());
            if (ev.t === "delta") {
              setPreview((p) => p + ev.v);
            } else if (ev.t === "final") {
              setPreview("");
              const { t: _tag, ...a } = ev;
              setTurns((ts) => ts.map((tn, i) => (i === ts.length - 1 ? { ...tn, a } : tn)));
            } else if (ev.t === "refused") {
              const a: AskResponse = {
                question: q, lang, mode: "offline-extractive",
                answer_en: "I cannot answer this from the available provisions. Please consult the Ministry of Ayush or a legal professional.",
                answer_hi: null, citations: [], dropped_sentences: 0, latency_ms: 0,
              };
              setPreview("");
              setTurns((ts) => ts.map((tn, i) => (i === ts.length - 1 ? { ...tn, a } : tn)));
            }
          } catch { /* partial JSON line — next chunk completes it */ }
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Request failed");
      setTurns((t) => t.slice(0, -1));
    } finally {
      setLoading(false);
      setPreview("");
    }
  }

  function onForm(e: FormEvent) {
    e.preventDefault();
    ask();
  }

  function focusCitation(k: string) {
    const el = document.getElementById(`cite-${k}`);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "center" });
      el.classList.add("cited-flash");
      setTimeout(() => el.classList.remove("cited-flash"), 2700);
    }
  }

  return (
    <div className="flex h-screen flex-col">
      {/* ——— Sticky glass header ——— */}
      <header className="glass-deep z-20 flex items-center justify-between gap-3 border-x-0 border-t-0 px-5 py-3">
        <div className="flex items-center gap-2.5">
          <span className="grid size-8 place-items-center rounded-xl border border-emerald-300/25 bg-emerald-300/10 text-base" aria-hidden="true">🌿</span>
          <div className="leading-tight">
            <div className="font-display text-[15px] font-bold">
              IP-SAKTI <span className="text-emerald-300">Sahayak</span>
            </div>
            <div className="text-[10px] text-slate-500">Ayurveda IP guidance, cited to the provision</div>
          </div>
        </div>
        {health && (
          <div className="flex items-center gap-1.5 text-[10px] font-medium">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-300/20 bg-emerald-300/[0.07] px-2.5 py-1 text-emerald-200">
              <span className="relative flex size-1.5">
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-300 opacity-60" />
                <span className="relative inline-flex size-1.5 rounded-full bg-emerald-300" />
              </span>
              {health.clauses} provisions
            </span>
            <span className={`hidden rounded-full border px-2.5 py-1 sm:inline ${
              health.llm
                ? "border-indigo-300/25 bg-indigo-300/[0.08] text-indigo-200"
                : "border-amber-300/20 bg-amber-300/[0.07] text-amber-200"
            }`}>
              {health.llm ? (health.model ?? "LLM").split("/").pop() : "Offline · extractive"}
            </span>
          </div>
        )}
      </header>

      {/* ——— Conversation river ——— */}
      <div ref={riverRef} className="flex-1 overflow-y-auto px-4 sm:px-6">
        <div className="mx-auto max-w-3xl py-8">
          {turns.length === 0 && !loading && (
            <div className="rise-in flex flex-col items-center py-14 text-center">
              <span className="mb-6 grid size-16 place-items-center rounded-3xl border border-emerald-300/20 bg-emerald-300/[0.06] text-3xl" aria-hidden="true">🌿</span>
              <h1 className="font-display max-w-lg text-3xl font-bold leading-tight sm:text-4xl">
                Ask how to protect your <span className="text-emerald-300">Ayurvedic</span> work
              </h1>
              <p className="mt-3 max-w-md text-sm leading-relaxed text-slate-400">
                Patents, biodiversity clearance, licensing, GI, trade marks, export — every claim cited to a provision, India and international kept distinct.
              </p>
              <div className="mt-8 grid w-full max-w-xl gap-2 sm:grid-cols-2">
                {STARTERS[lang].map((s, i) => (
                  <button
                    key={s.q}
                    onClick={() => ask(s.q)}
                    className="chip-in glass group rounded-xl p-3 text-left transition-[transform,background-color] duration-200 hover:-translate-y-0.5 hover:bg-white/[0.06] active:scale-[0.98]"
                    style={{ animationDelay: `${i * 70}ms` }}
                  >
                    <span className="text-[13px] font-medium text-slate-200">{s.label}</span>
                    <span className="mt-0.5 block text-[11px] text-slate-500">{s.q.slice(0, 58)}…</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {turns.map((t, i) => (
            <div key={i} className="rise-in mb-8 space-y-3" style={{ animationDelay: "40ms" }}>
              {/* user bubble */}
              <div className="flex justify-end">
                <div lang={t.lang === "hi" ? "hi" : "en"} className="glass-raise max-w-[85%] rounded-2xl rounded-br-md px-4 py-3 text-[14.5px] leading-relaxed">
                  {t.q}
                </div>
              </div>

              {/* answer */}
              {t.a && <AnswerCard a={t.a} lang={t.lang} onCite={focusCitation} onSpeak={speak} />}

              {!t.a && loading && (
                <div className="max-w-[92%]">
                  <div className="glass-deep rounded-2xl rounded-bl-md p-4">
                    {preview ? (
                      <p className="leading-relaxed text-[15px] text-slate-300/80 text-wrap-pretty">{preview}</p>
                    ) : (
                      <>
                        <div className="flex items-center gap-3">
                          <div className="flex gap-1.5" aria-label="Thinking">
                            <span className="typing-dot" />
                            <span className="typing-dot" />
                            <span className="typing-dot" />
                          </div>
                          <span className="text-[12px] text-slate-400">
                            Consulting the provisions<span className="font-mono2 tabular-nums text-slate-500"> · {elapsed}s</span>
                          </span>
                        </div>
                        <div className="mt-3.5 space-y-2">
                          <div className="shimmer h-3 w-11/12 rounded" />
                          <div className="shimmer h-3 w-8/12 rounded" />
                          <div className="shimmer h-3 w-9/12 rounded" />
                        </div>
                      </>
                    )}
                  </div>
                </div>
              )}
            </div>
          ))}

          {error && (
            <div role="alert" className="glass rounded-xl border-rose-300/25 bg-rose-300/[0.06] p-3.5 text-sm text-rose-200">
              {error} — is the backend running on port 8000?
            </div>
          )}
        </div>
      </div>

      {/* ——— Docked ask console ——— */}
      <div className="z-20 px-4 pb-4 pt-1 sm:px-6">
        <form onSubmit={onForm} className="glass console mx-auto max-w-3xl rounded-2xl p-3 transition-shadow duration-300">
          <div className="flex items-end gap-2">
            <div className="flex-1">
              <label htmlFor="q" className="sr-only">Your question</label>
              <textarea
                id="q"
                ref={consoleRef}
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); ask(); }
                }}
                placeholder={lang === "hi"
                  ? "अपना प्रश्न लिखें… (Enter भेजने के लिए)"
                  : "Ask anything about Ayurvedic IP… (Enter to send)"}
                rows={1}
                className="max-h-40 w-full resize-none bg-transparent py-2 text-[14.5px] leading-relaxed text-slate-100 placeholder:text-slate-500 focus:outline-none"
                style={{ height: "auto" }}
              />
            </div>
            <button
              type="button"
              onClick={startVoice}
              aria-label="Voice input"
              className={`grid size-10 shrink-0 place-items-center rounded-xl border transition-[transform,background-color] duration-200 active:scale-95 ${
                listening
                  ? "border-rose-300/30 bg-rose-300/10 text-rose-200"
                  : "border-white/10 bg-white/[0.03] text-slate-300 hover:bg-white/[0.08]"
              }`}
            >
              <span aria-hidden="true" className="text-sm">{listening ? "●" : "🎤"}</span>
            </button>
            <button
              type="submit"
              disabled={loading || !question.trim()}
              aria-label="Send"
              className="grid size-10 shrink-0 place-items-center rounded-xl bg-emerald-300 text-emerald-950 shadow-[0_4px_20px_rgba(110,231,183,0.3)] transition-[transform,box-shadow,opacity] duration-200 hover:shadow-[0_4px_28px_rgba(110,231,183,0.45)] active:scale-95 disabled:pointer-events-none disabled:opacity-30"
            >
              <svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <path d="M2 8h11M9 4l4 4-4 4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          </div>
          <div className="mt-1.5 flex items-center justify-between pl-1">
            <div className="flex rounded-lg border border-white/10 bg-white/[0.03] p-0.5 text-[10px] font-semibold" role="group" aria-label="Language">
              {(["en", "hi"] as const).map((l) => (
                <button
                  key={l}
                  type="button"
                  onClick={() => setLang(l)}
                  aria-pressed={lang === l}
                  className={`rounded-md px-2.5 py-1 transition-colors duration-200 ${
                    lang === l ? "bg-emerald-300/15 text-emerald-200" : "text-slate-400 hover:text-slate-200"
                  }`}
                >
                  {l === "en" ? "EN" : "हिं"}
                </button>
              ))}
            </div>
            <span className="hidden text-[10px] text-slate-600 sm:block">Not legal advice — demo corpus · SIH 2026</span>
          </div>
        </form>
      </div>

      {/* aurora sits behind everything */}
      <div className="aurora" aria-hidden="true">
        <div className="sun" />
        <div className="stars" />
      </div>
      <div className="pointer-events-none fixed inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#04060d] to-transparent" aria-hidden="true" />
    </div>
  );
}

function AnswerCard({
  a, lang, onCite, onSpeak,
}: {
  a: AskResponse;
  lang: "en" | "hi";
  onCite: (k: string) => void;
  onSpeak: (text: string, langTag: string) => void;
}) {
  const inCount = a.citations.filter((c) => c.jurisdiction !== "INT").length;
  const intCount = a.citations.length - inCount;

  // parse answer into: headline (lead sentences), points, next-steps
  const sentences = a.answer_en.split(/(?<=[.!?।])\s+/).filter(Boolean);
  const VERDICT = /^(yes|no|you (do not|don'?t|need|must|should)|generally|under sec\. \d)/i;
  const leadCount = sentences.length > 1 && !VERDICT.test(sentences[0].trim())
    ? 2 : 1;
  const headline = sentences.slice(0, leadCount).join(" ");
  const body = sentences.slice(leadCount);
  const nextIdx = body.findIndex((s) => /^next steps/i.test(s.trim()));
  const points = nextIdx === -1 ? body : body.slice(0, nextIdx);
  const steps = nextIdx === -1 ? [] : body.slice(nextIdx).filter((s) => !/not legal advice/i.test(s));

  return (
    <div className="max-w-[92%]">
      <div className="glass-deep rounded-2xl rounded-bl-md p-4 sm:p-5">
        {/* meta row */}
        <div className="mb-3 flex flex-wrap items-center gap-2 text-[10px]">
          <span className="inline-flex items-center gap-1 rounded-full border border-emerald-300/20 bg-emerald-300/[0.07] px-2 py-0.5 font-medium text-emerald-200">
            <span className="size-1 rounded-full bg-emerald-300" />
            {a.mode === "llm" ? "LLM-composed · audited" : "Extractive · audited"}
          </span>
          <span className="rounded-full border border-white/10 bg-white/[0.03] px-2 py-0.5 font-mono2 tabular-nums text-slate-400">
            {a.latency_ms} ms
          </span>
          {a.citations.length > 0 && (
            <span className="rounded-full border border-white/10 bg-white/[0.03] px-2 py-0.5 tabular-nums text-slate-400">
              {inCount} India{intCount > 0 ? ` · ${intCount} Intl` : ""} cited
            </span>
          )}
        </div>

        {/* headline */}
        {headline && (
          <div className="direct-answer mb-4 rounded-r-lg py-2 pr-3 pl-3">
            <AnswerText text={headline} onCite={onCite} />
          </div>
        )}

        {/* Hindi panel */}
        {lang === "hi" && a.answer_hi && (
          <div lang="hi" className="mb-4 rounded-xl border border-white/[0.06] bg-white/[0.02] p-3.5">
            <div className="mb-1.5 text-[9px] font-semibold tracking-[0.14em] text-slate-500">हिंदी उत्तर</div>
            <AnswerText text={a.answer_hi} onCite={onCite} />
          </div>
        )}

        {/* numbered points */}
        {points.length > 0 && (
          <ol className="space-y-2.5">
            {points.map((p, i) => (
              <li key={i} className="flex gap-3">
                <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-md border border-white/10 bg-white/[0.04] font-mono2 text-[10px] text-slate-400">
                  {i + 1}
                </span>
                <AnswerText text={p} onCite={onCite} />
              </li>
            ))}
          </ol>
        )}

        {/* next steps */}
        {steps.length > 0 && (
          <div className="mt-4 rounded-xl border border-emerald-300/15 bg-emerald-300/[0.04] p-3.5">
            <div className="mb-1.5 text-[9px] font-semibold tracking-[0.14em] text-emerald-300/90">NEXT STEPS</div>
            <AnswerText text={steps.join(" ")} onCite={onCite} />
          </div>
        )}

        {/* actions */}
        <div className="mt-4 flex gap-2">
          <button
            onClick={() => onSpeak(a.answer_hi ?? a.answer_en, lang === "hi" ? "hi-IN" : "en-IN")}
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.03] px-3 py-1.5 text-[11px] font-medium text-slate-300 transition-[transform,background-color] duration-200 hover:bg-white/[0.07] active:scale-95"
          >
            <span aria-hidden="true">🔊</span> Listen
          </button>
          {a.dropped_sentences > 0 && (
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-amber-300/15 bg-amber-300/[0.05] px-3 py-1.5 text-[11px] text-amber-200/90">
              {a.dropped_sentences} uncited claim{a.dropped_sentences === 1 ? "" : "s"} withheld
            </span>
          )}
        </div>
      </div>

      {/* sources */}
      {a.citations.length > 0 && (
        <div className="mt-3">
          <div className="mb-2 flex items-center gap-2 px-1 text-[9px] font-semibold tracking-[0.14em] text-slate-500">
            SOURCES
            <span className="rounded-full border border-white/10 bg-white/[0.03] px-1.5 py-0.5 font-mono2 text-[9px] tabular-nums text-slate-400">
              {a.citations.length}
            </span>
          </div>
          <div className="grid gap-2 lg:grid-cols-2">
            {a.citations.map((c, ci) => (
              <div
                key={c.cite_key}
                id={`cite-${c.cite_key}`}
                className="chip-in glass rounded-xl p-3.5"
                style={{ animationDelay: `${ci * 60}ms` }}
              >
                <div className="mb-1 flex flex-wrap items-center gap-1.5">
                  <span className="font-mono2 text-[10px] font-semibold text-emerald-300">{c.cite_key}</span>
                  <span className={`rounded-full px-1.5 py-px text-[9px] font-semibold ${
                    c.jurisdiction === "INT"
                      ? "border border-sky-300/25 bg-sky-300/10 text-sky-200"
                      : "border border-emerald-300/25 bg-emerald-300/10 text-emerald-200"
                  }`}>
                    {c.jurisdiction === "INT" ? "Intl" : "India"}
                  </span>
                  <span className="text-[10px] text-slate-500">{c.source} · {c.clause_ref}</span>
                </div>
                <div className="text-[12.5px] font-medium text-slate-200">{c.title}</div>
                <p className="mt-1 text-[11px] leading-relaxed text-slate-400 text-wrap-pretty">{c.text}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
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

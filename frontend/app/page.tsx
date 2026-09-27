"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import { AppShell } from "../components/layout/AppShell";
import { ConsultationRail } from "../components/layout/ConsultationRail";
import { EvidenceRail, MobileEvidenceSheet } from "../components/layout/EvidenceRail";
import { WelcomeState } from "../components/consultation/WelcomeState";
import { QuestionBlock, AnswerCard } from "../components/consultation/AnswerCard";
import { Composer } from "../components/consultation/Composer";
import { STARTERS } from "../lib/prompts";
import { buildHistory, fetchCitation, fetchHealth, refusalResponse, streamConsultation } from "../lib/consultation";
import type { Citation, Health, Language, StreamFinalEvent, Turn } from "../lib/types";

export default function Home() {
  const [question, setQuestion] = useState("");
  const [lang, setLang] = useState<Language>("en");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [turns, setTurns] = useState<Turn[]>([]);
  const [health, setHealth] = useState<Health | null>(null);
  const [listening, setListening] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [selectedCitation, setSelectedCitation] = useState<Citation | null>(null);
  const composerRef = useRef<HTMLTextAreaElement>(null);
  const workspaceRef = useRef<HTMLDivElement>(null);

  useEffect(() => { fetchHealth().then(setHealth).catch(() => setHealth(null)); }, []);
  useEffect(() => { if (!loading) return; setElapsed(0); const timer = window.setInterval(() => setElapsed((value) => value + 1), 1000); return () => window.clearInterval(timer); }, [loading]);
  useEffect(() => { workspaceRef.current?.scrollTo({ top: workspaceRef.current.scrollHeight, behavior: "smooth" }); }, [turns, loading]);
  useEffect(() => { if (!selectedCitation) return; const handleKey = (event: KeyboardEvent) => { if (event.key === "Escape") setSelectedCitation(null); }; window.addEventListener("keydown", handleKey); return () => window.removeEventListener("keydown", handleKey); }, [selectedCitation]);

  function focusComposer() { window.setTimeout(() => composerRef.current?.focus(), 0); }
  function newConsultation() { setTurns([]); setQuestion(""); setError(null); setSelectedCitation(null); focusComposer(); }
  function speak(text: string, langTag: string) { if (!window.speechSynthesis) return; const utterance = new SpeechSynthesisUtterance(text.replace(/\[[A-Z0-9-]+\]/g, "")); utterance.lang = langTag; window.speechSynthesis.cancel(); window.speechSynthesis.speak(utterance); }
  function startVoice() {
    const browserWindow = window as typeof window & { SpeechRecognition?: new () => SpeechRecognitionLike; webkitSpeechRecognition?: new () => SpeechRecognitionLike };
    const Recognition = browserWindow.SpeechRecognition || browserWindow.webkitSpeechRecognition;
    if (!Recognition) { setError("Voice input is not supported in this browser."); return; }
    const recognition = new Recognition(); recognition.lang = lang === "hi" ? "hi-IN" : "en-IN"; recognition.interimResults = false; recognition.onresult = (event) => { setQuestion(event.results[0][0].transcript); setListening(false); focusComposer(); }; recognition.onerror = () => setListening(false); recognition.onend = () => setListening(false); setListening(true); recognition.start();
  }
  async function ask(nextQuestion?: string) {
    const currentQuestion = (nextQuestion ?? question).trim(); if (!currentQuestion || loading) return; setLoading(true); setError(null); setSelectedCitation(null);
    const turnIndex = turns.length; setTurns((current) => [...current, { q: currentQuestion, lang, a: null }]); setQuestion("");
    try { await streamConsultation(currentQuestion, lang, buildHistory(turns), (event) => { if (event.t === "final") { const { t: _tag, ...answer } = event as StreamFinalEvent; setTurns((current) => current.map((turn, index) => index === turnIndex ? { ...turn, a: answer } : turn)); } else if (event.t === "refused") { setTurns((current) => current.map((turn, index) => index === turnIndex ? { ...turn, a: refusalResponse(currentQuestion, lang) } : turn)); } }); }
    catch (requestError) { setError(requestError instanceof Error ? requestError.message : "Request failed"); setQuestion(currentQuestion); setTurns((current) => current.slice(0, -1)); }
    finally { setLoading(false); }
  }
  function submit(event: FormEvent) { event.preventDefault(); void ask(); }
  function openCitation(citationOrKey: Citation | string) { if (typeof citationOrKey !== "string") { setSelectedCitation(citationOrKey); return; } const local = turns.flatMap((turn) => turn.a?.citations ?? []).find((citation) => citation.cite_key.toLowerCase() === citationOrKey.toLowerCase()); if (local) { setSelectedCitation(local); return; } void fetchCitation(citationOrKey).then((citation) => { if (citation) setSelectedCitation(citation); }); }

  return <AppShell health={health} onNewConsultation={newConsultation}><div className="workspace-grid"><ConsultationRail health={health} turns={turns} lang={lang} onNewConsultation={newConsultation} onSelectTurn={(index) => workspaceRef.current?.children[index]?.scrollIntoView({ behavior: "smooth" })} /><main className="consultation-workspace"><div className="mobile-status"><span className="eyebrow">Evidence desk</span><span>{health?.clauses ?? "—"} indexed demo provisions</span></div><div className="workspace-scroll" ref={workspaceRef}>{turns.length === 0 && !loading && <WelcomeState lang={lang} prompts={STARTERS[lang]} onPrompt={(prompt) => { setQuestion(prompt); focusComposer(); }} />}{turns.map((turn, index) => <section className="turn" key={`${turn.q}-${index}`}><QuestionBlock question={turn.q} />{turn.a ? <AnswerCard answer={turn.a} lang={turn.lang} onCite={openCitation} onSpeak={speak} /> : loading ? <div className="loading-card" role="status" aria-live="polite"><div className="loading-spinner" /><div><strong>Finding relevant provisions</strong><span>Retrieving, auditing, and preparing the answer · {elapsed}s</span></div></div> : null}</section>)}{error && <div className="error-card" role="alert"><strong>We could not complete that consultation.</strong><span>{error}. Your question is still available to retry.</span><button className="button button-secondary button-small" type="button" onClick={() => void ask(turns.at(-1)?.q)}>Retry</button></div>}</div><Composer question={question} lang={lang} loading={loading} listening={listening} inputRef={composerRef} onQuestionChange={setQuestion} onLangChange={setLang} onVoice={startVoice} onSubmit={submit} /></main><EvidenceRail citation={selectedCitation} onClose={() => setSelectedCitation(null)} onSpeak={speak} /></div><MobileEvidenceSheet citation={selectedCitation} onClose={() => setSelectedCitation(null)} onSpeak={speak} /></AppShell>;
}

type SpeechRecognitionLike = { lang: string; interimResults: boolean; onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null; onerror: (() => void) | null; onend: (() => void) | null; start: () => void };
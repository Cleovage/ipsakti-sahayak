import type { Citation } from "../../lib/types";
import { EvidenceCard } from "../evidence/EvidenceCard";
import { NextSteps } from "./NextSteps";

export function QuestionBlock({ question }: { question: string }) {
  return <div className="question-block"><span className="eyebrow">Your question</span><p>“{question}”</p></div>;
}

export function AnswerCard({
  answer,
  lang,
  onCite,
  onSpeak,
}: {
  answer: import("../../lib/types").AskResponse;
  lang: "en" | "hi";
  onCite: (citation: Citation | string) => void;
  onSpeak: (text: string, langTag: string) => void;
}) {
  const displayText = lang === "hi" && answer.answer_hi ? answer.answer_hi : answer.answer_en;
  const conversational = answer.mode === "conversational" || answer.citations.length === 0;
  // Split only an explicit heading; never infer a legal verdict from the first sentence.
  const nextHeading = /\bNext steps\s*:/i.exec(displayText);
  const answerText = nextHeading ? displayText.slice(0, nextHeading.index).trim() : displayText;
  const nextSteps = nextHeading ? displayText.slice(nextHeading.index + nextHeading[0].length).trim() : "";
  const india = answer.citations.some((citation) => citation.jurisdiction === "IN");
  const international = answer.citations.some((citation) => citation.jurisdiction === "INT");

  return <article className={`answer-card ${conversational ? "answer-conversational" : ""}`}>
    <div className="answer-meta"><span className="answer-label"><span className="status-dot is-ready" /> {conversational ? "Conversation" : answer.mode === "llm" ? "LLM-assisted · audited" : "Extractive · audited"}</span><span>{answer.latency_ms} ms</span></div>
    {!conversational && <div className="regime-row" aria-label="Jurisdictions in evidence">{india && <span className="regime-badge india">India</span>}{international && <span className="regime-badge international">International</span>}</div>}
    {lang === "hi" && !answer.answer_hi && <div className="language-note" lang="en">Hindi translation unavailable in offline mode. The audited English answer and citations are shown below.</div>}
    {lang === "hi" && answer.answer_hi && <div className="answer-language-label" lang="hi">हिन्दी उत्तर</div>}
    <div className="answer-copy" lang={lang === "hi" && answer.answer_hi ? "hi" : "en"}>{renderCitationText(answerText, onCite)}</div>
    {!conversational && <>
      {nextSteps && <NextSteps>{renderCitationText(nextSteps, onCite)}</NextSteps>}
    </>}
    {answer.dropped_sentences > 0 && <div className="boundary-note"><strong>Evidence boundary</strong><span>{answer.dropped_sentences} claim{answer.dropped_sentences === 1 ? "" : "s"} withheld because the available provisions could not support them.</span></div>}
    <div className="answer-actions"><button className="button button-secondary button-small" type="button" onClick={() => onSpeak(displayText, lang === "hi" ? "hi-IN" : "en-IN")}>Listen</button><span className="answer-boundary">General guidance from indexed provisions.</span></div>
    {!conversational && <div className="evidence-list"><div className="evidence-heading"><span className="eyebrow">Evidence trail</span><span>{answer.citations.length} source{answer.citations.length === 1 ? "" : "s"}</span></div><div className="evidence-grid">{answer.citations.map((citation) => <EvidenceCard citation={citation} key={citation.cite_key} onSelect={onCite} compact />)}</div></div>}
  </article>;
}

function renderCitationText(text: string, onCite: (citation: Citation | string) => void) {
  return text.split(/(\[[A-Z0-9-]+\])/g).map((part, index) => {
    const match = part.match(/^\[([A-Z0-9-]+)\]$/);
    return match ? <button className="citation-chip" type="button" key={`${part}-${index}`} onClick={() => onCite(match[1])} title={`Inspect ${match[1]}`}>{match[1]}</button> : <span key={`${part}-${index}`}>{part}</span>;
  });
}

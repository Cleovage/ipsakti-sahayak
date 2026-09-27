import type { FormEvent, RefObject } from "react";
import type { Language } from "../../lib/types";
import { ArrowIcon, MicIcon } from "../brand/BrandMark";

export function Composer({
  question,
  lang,
  loading,
  listening,
  inputRef,
  onQuestionChange,
  onLangChange,
  onVoice,
  onSubmit,
}: {
  question: string;
  lang: Language;
  loading: boolean;
  listening: boolean;
  inputRef: RefObject<HTMLTextAreaElement>;
  onQuestionChange: (value: string) => void;
  onLangChange: (value: Language) => void;
  onVoice: () => void;
  onSubmit: (event: FormEvent) => void;
}) {
  return <form className="composer" onSubmit={onSubmit}>
    <label htmlFor="q">Describe your product, ingredient, process, or market.</label>
    <textarea id="q" ref={inputRef} value={question} rows={2} onChange={(event) => onQuestionChange(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter" && !event.shiftKey) { event.preventDefault(); event.currentTarget.form?.requestSubmit(); } }} placeholder={lang === "hi" ? "उदाहरण: मेरे पास निर्यात के लिए ब्राह्मी अर्क है। फाइलिंग से पहले क्या जाँचूँ?" : "Example: I developed a Brahmi extract for export. What should I check before filing?"} />
    <div className="composer-controls"><div className="language-group" role="group" aria-label="Question language"><button type="button" onClick={() => onLangChange("en")} aria-pressed={lang === "en"}>English</button><button type="button" onClick={() => onLangChange("hi")} aria-pressed={lang === "hi"} lang="hi">हिन्दी</button></div><div className="composer-actions"><button className={`button button-secondary voice-button ${listening ? "is-listening" : ""}`} type="button" onClick={onVoice}><MicIcon width={18} height={18} /> {listening ? "Listening…" : "Voice input"}</button><button className="button button-primary send-button" type="submit" disabled={loading || !question.trim()}>{loading ? "Checking…" : "Ask Sahayak"}<ArrowIcon width={17} height={17} /></button></div></div>
    <p className="composer-boundary">General guidance from indexed demo provisions · not legal advice.</p>
  </form>;
}

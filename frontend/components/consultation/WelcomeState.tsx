import type { ConsultationPrompt, Language } from "../../lib/types";
import { ArrowIcon, BrandMark } from "../brand/BrandMark";

export function WelcomeState({
  lang,
  prompts,
  onPrompt,
}: {
  lang: Language;
  prompts: ConsultationPrompt[];
  onPrompt: (question: string) => void;
}) {
  return (
    <section className="welcome-state" aria-labelledby="welcome-title">
      <div className="welcome-mark"><BrandMark size={54} className="brand-mark" /></div>
      <p className="eyebrow">SIH26045 · AYUSH IP &amp; regulatory guidance</p>
      <h1 id="welcome-title">Protect the idea before you <em>scale the product.</em></h1>
      <p className="welcome-lede">A practical starting point for researchers, practitioners, cultivators, and startups navigating patents, biodiversity, traditional knowledge, licensing, and export.</p>
      <div className="how-it-works" aria-label="How the consultation works"><span>Ask</span><i>→</i><span>Retrieve</span><i>→</i><span>Audit</span><i>→</i><span>Act</span></div>
      <div className="prompt-grid">
        {prompts.map((prompt) => <button className="prompt-card" type="button" key={prompt.question} onClick={() => onPrompt(prompt.question)}><span className="prompt-eyebrow">{prompt.eyebrow}</span><strong>{prompt.label}</strong><span className="prompt-question">“{prompt.question}”</span><span className="prompt-action">Use this example <ArrowIcon width={15} height={15} /></span></button>)}
      </div>
      <div className="trust-strip"><div><strong>Evidence first</strong><span>Claims are tied to retrieved provisions.</span></div><div><strong>Regimes stay distinct</strong><span>India and international sources are labelled.</span></div><div><strong>Offline-ready</strong><span>Extractive fallback stays available.</span></div></div>
      <p className="welcome-language">Showing prompts in {lang === "en" ? "English" : "हिन्दी"}. Select a language below to switch.</p>
    </section>
  );
}

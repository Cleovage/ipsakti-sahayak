import type { Health, Language, Turn } from "../../lib/types";
import { BrandMark } from "../brand/BrandMark";
import { RuntimeStatus } from "../status/RuntimeStatus";

export function ConsultationRail({
  health,
  turns,
  lang,
  onNewConsultation,
  onSelectTurn,
}: {
  health: Health | null;
  turns: Turn[];
  lang: Language;
  onNewConsultation: () => void;
  onSelectTurn: (index: number) => void;
}) {
  return (
    <aside className="consultation-rail" aria-label="Consultation navigation">
      <div className="rail-identity"><BrandMark size={34} className="brand-mark" /><div><strong>IP-SAKTI</strong><span>Sahayak</span></div></div>
      <button className="button button-primary rail-new" type="button" onClick={onNewConsultation}><span aria-hidden="true">＋</span> New consultation</button>
      <div className="rail-section">
        <div className="eyebrow">What we cover</div>
        <ul className="topic-list"><li>Patents &amp; traditional knowledge</li><li>Biodiversity &amp; NBA pathways</li><li>Licensing, GI &amp; trade marks</li><li>International filing &amp; export</li></ul>
      </div>
      <div className="rail-section rail-history">
        <div className="eyebrow">This consultation</div>
        {turns.length === 0 ? <p className="rail-muted">Your questions will appear here.</p> : <ol>{turns.map((turn, index) => <li key={`${turn.q}-${index}`}><button type="button" onClick={() => onSelectTurn(index)}>{turn.q}</button></li>)}</ol>}
      </div>
      <div className="rail-bottom"><RuntimeStatus health={health} /><p>English and हिन्दी queries supported. Answers stay bounded by the indexed corpus.</p><span className="rail-lang">Selected: {lang === "en" ? "English" : "हिन्दी"}</span></div>
    </aside>
  );
}

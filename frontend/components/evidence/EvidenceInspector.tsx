import type { Citation } from "../../lib/types";
import { CloseIcon, SpeakerIcon } from "../brand/BrandMark";

export function EvidenceInspector({
  citation,
  onClose,
  onSpeak,
}: {
  citation: Citation | null;
  onClose: () => void;
  onSpeak: (text: string, langTag: string) => void;
}) {
  if (!citation) return <div className="evidence-empty"><span className="evidence-empty-mark">⌁</span><h2>Evidence trail</h2><p>Select a citation in the answer to inspect the retrieved provision.</p><div className="legend"><span><i className="legend-dot india" /> India</span><span><i className="legend-dot international" /> International</span><span><i className="legend-dot note" /> Practice note</span></div></div>;
  return <div className="evidence-inspector"><div className="inspector-header"><div><span className="eyebrow">Selected evidence</span><div className="inspector-key">{citation.cite_key}</div></div><button className="icon-button" type="button" onClick={onClose} aria-label="Close evidence" title="Close evidence"><CloseIcon width={18} height={18} /></button></div><div className="inspector-badges"><span className={`regime-badge ${citation.jurisdiction === "INT" ? "international" : "india"}`}>{citation.jurisdiction === "INT" ? "International" : "India"}</span><span className="text-status">{citation.abridged ? "Abridged demo excerpt" : "Source record"}</span></div><h2>{citation.title}</h2><p className="inspector-ref">{citation.source} · {citation.clause_ref}</p><div className="provision"><div className="eyebrow">Stored provision text</div><blockquote>{citation.text}</blockquote></div>{citation.note && <div className="practical-note"><div className="eyebrow">Practical note · not law</div><p>{citation.note}</p></div>}{citation.keywords && citation.keywords.length > 0 && <div className="keyword-list">{citation.keywords.map((keyword) => <span key={keyword}>#{keyword}</span>)}</div>}<div className="inspector-actions"><button className="button button-secondary button-small" type="button" onClick={() => onSpeak(`${citation.title}. ${citation.text}`, "en-IN")}><SpeakerIcon width={16} height={16} /> Listen</button><button className="button button-secondary button-small" type="button" onClick={() => navigator.clipboard.writeText(`[${citation.cite_key}] ${citation.title}\n${citation.source} · ${citation.clause_ref}\n\n${citation.text}`)}>Copy citation</button></div><p className="source-link-note">Source link not attached to this demo record.</p></div>;
}

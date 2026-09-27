import type { Citation } from "../../lib/types";

export function EvidenceCard({
  citation,
  onSelect,
  compact = false,
}: {
  citation: Citation;
  onSelect: (citation: Citation) => void;
  compact?: boolean;
}) {
  const international = citation.jurisdiction === "INT";
  return <button className={`evidence-card ${compact ? "evidence-card-compact" : ""}`} type="button" onClick={() => onSelect(citation)} title={`Inspect ${citation.cite_key}`}>
    <span className="evidence-card-top"><span className="cite-key">{citation.cite_key}</span><span className={`regime-badge ${international ? "international" : "india"}`}>{international ? "International" : "India"}</span></span>
    <strong>{citation.title}</strong><span className="evidence-ref">{citation.source} · {citation.clause_ref}</span><span className="evidence-excerpt">{citation.text}</span><span className="evidence-status">{citation.abridged ? "Abridged demo excerpt" : "Source record"} <span aria-hidden="true">↗</span></span>
  </button>;
}

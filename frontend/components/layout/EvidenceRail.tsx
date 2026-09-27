import type { Citation } from "../../lib/types";
import { EvidenceInspector } from "../evidence/EvidenceInspector";

export function EvidenceRail({ citation, onClose, onSpeak }: { citation: Citation | null; onClose: () => void; onSpeak: (text: string, langTag: string) => void }) {
  return <aside className="evidence-rail" aria-label="Evidence inspector"><EvidenceInspector citation={citation} onClose={onClose} onSpeak={onSpeak} /></aside>;
}

export function MobileEvidenceSheet({ citation, onClose, onSpeak }: { citation: Citation | null; onClose: () => void; onSpeak: (text: string, langTag: string) => void }) {
  if (!citation) return null;
  return <div className="mobile-evidence-backdrop" role="presentation" onClick={(event) => { if (event.target === event.currentTarget) onClose(); }}><section className="mobile-evidence-sheet" role="dialog" aria-modal="true" aria-label="Evidence inspector"><EvidenceInspector citation={citation} onClose={onClose} onSpeak={onSpeak} /></section></div>;
}

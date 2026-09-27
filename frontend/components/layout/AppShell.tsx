import { BrandMark } from "../brand/BrandMark";
import type { Health } from "../../lib/types";
import { RuntimeStatus } from "../status/RuntimeStatus";

export function AppShell({
  children,
  health,
  onNewConsultation,
}: {
  children: React.ReactNode;
  health: Health | null;
  onNewConsultation: () => void;
}) {
  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="topbar-brand">
          <BrandMark size={38} className="brand-mark" />
          <div>
            <div className="brand-name"><span>IP-SAKTI</span> Sahayak</div>
            <div className="brand-caption">AYUSH intellectual-property guidance</div>
          </div>
        </div>
        <div className="topbar-actions">
          <RuntimeStatus health={health} compact />
          <button className="button button-secondary button-compact" type="button" onClick={onNewConsultation}>New consultation</button>
        </div>
      </header>
      {children}
      <footer className="site-boundary">General guidance from indexed demo provisions — not legal advice, not an approval, and not a substitute for a qualified professional.</footer>
    </div>
  );
}

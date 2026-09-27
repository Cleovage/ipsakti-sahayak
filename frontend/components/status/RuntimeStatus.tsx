import type { Health } from "../../lib/types";

export function RuntimeStatus({ health, compact = false }: { health: Health | null; compact?: boolean }) {
  const ready = health?.status === "ok" && health.index_ready;
  return (
    <div className={`runtime-status ${compact ? "runtime-compact" : ""}`} role="status" aria-live="polite">
      <span className={`status-dot ${ready ? "is-ready" : ""}`} aria-hidden="true" />
      {ready ? (
        <span>{health.clauses} indexed demo provisions <span className="status-mode">· {health.llm ? "LLM-assisted" : "Offline · extractive"}</span></span>
      ) : (
        <span>Backend status unavailable · check connection</span>
      )}
    </div>
  );
}

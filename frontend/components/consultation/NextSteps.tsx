import type { ReactNode } from "react";

export function NextSteps({ children }: { children: ReactNode }) {
  return <section className="next-steps"><div className="eyebrow">Next steps</div><p>{children}</p></section>;
}

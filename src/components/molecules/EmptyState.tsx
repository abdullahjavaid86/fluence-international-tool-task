import type { ReactNode } from "react";

export const EmptyState = ({ children }: { children: ReactNode }) => (
  <div className="rounded-xl border border-dashed border-ink/15 bg-panel/60 px-6 py-12 text-center text-ink-soft">
    {children}
  </div>
);

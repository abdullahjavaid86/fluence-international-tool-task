import type { ReactNode } from "react";

export const EmptyState = ({ children }: { children: ReactNode }) => (
  <div className="rounded-lg border-2 border-dashed border-line px-6 py-10 text-center text-ink-soft">
    {children}
  </div>
);

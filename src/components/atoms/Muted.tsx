import type { ReactNode } from "react";

export const Muted = ({ children }: { children: ReactNode }) => (
  <p className="text-sm text-ink-soft">{children}</p>
);

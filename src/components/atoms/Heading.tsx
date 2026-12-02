import type { ReactNode } from "react";

export const Heading = ({ children }: { children: ReactNode }) => (
  <h1 className="font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl">
    {children}
  </h1>
);

import type { ReactNode } from "react";

export const Heading = ({ children }: { children: ReactNode }) => (
  <h1 className="font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">
    {children}
  </h1>
);

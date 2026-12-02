import type { ReactNode } from "react";
import { Heading } from "../atoms/Heading";

type Props = { title: string; action?: ReactNode; children: ReactNode };

export const PageShell = ({ title, action, children }: Props) => (
  <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">
    <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
      <Heading>{title}</Heading>
      {action}
    </div>
    {children}
  </main>
);

import type { ReactNode } from "react";

export const FormField = ({ label, children }: { label: string; children: ReactNode }) => (
  <label className="flex flex-col gap-1.5 text-sm font-medium text-ink">
    {label}
    {children}
  </label>
);

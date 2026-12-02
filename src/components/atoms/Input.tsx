import type { InputHTMLAttributes } from "react";

export const INPUT_CLASS =
  "w-full rounded-md border border-line bg-panel px-3 py-2 text-sm text-ink placeholder:text-ink-soft/70";

export const Input = (props: InputHTMLAttributes<HTMLInputElement>) => (
  <input className={INPUT_CLASS} {...props} />
);

import type { ReactNode } from "react";

const TONES = {
  neutral: "bg-ink/8 text-ink",
  go: "bg-go/12 text-go",
  stop: "bg-stop/12 text-stop",
  hazard: "bg-hazard/30 text-ink",
} as const;

export type Tone = keyof typeof TONES;

export const Badge = ({ tone = "neutral", children }: { tone?: Tone; children: ReactNode }) => (
  <span
    className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${TONES[tone]}`}
  >
    {children}
  </span>
);

import { COPY } from "@constants/copy";

const UNITS: [Intl.RelativeTimeFormatUnit, number][] = [
  ["day", 86_400_000],
  ["hour", 3_600_000],
  ["minute", 60_000],
];

const formatter = new Intl.RelativeTimeFormat("en", { numeric: "auto" });

export const timeAgo = (at: number, now = Date.now()) => {
  const diff = at - now;
  const match = UNITS.find(([, ms]) => Math.abs(diff) >= ms);
  return match ? formatter.format(Math.round(diff / match[1]), match[0]) : COPY.justNow;
};

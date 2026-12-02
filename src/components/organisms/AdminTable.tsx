import type { ReactNode } from "react";
import { COPY } from "@constants/copy";
import { Muted } from "../atoms/Muted";
import { EmptyState } from "../molecules/EmptyState";

type Props<T> = { rows: T[] | undefined; empty: string; render: (row: T) => ReactNode };

export const AdminTable = <T,>({ rows, empty, render }: Props<T>) => {
  if (!rows) return <Muted>{COPY.loading}</Muted>;
  if (!rows.length) return <EmptyState>{empty}</EmptyState>;
  return (
    <ul className="divide-y divide-line rounded-lg border border-line bg-panel">
      {rows.map(render)}
    </ul>
  );
};

"use client";

import type { FunctionReturnType } from "convex/server";
import { api } from "@convex/_generated/api";
import { COPY } from "@constants/copy";
import { usePagedTable } from "@/hooks/usePagedTable";
import { timeAgo } from "@/lib/time";
import { Stars } from "../../atoms/Stars";
import { DataTable, type Column } from "../DataTable";

type Feedback = FunctionReturnType<typeof api.reviews.platformNotes>["page"][number];

const COLUMNS: Column<Feedback>[] = [
  {
    header: "Rating",
    cell: (feedback) => <Stars value={feedback.stars} />,
    className: "whitespace-nowrap",
  },
  { header: "Note", cell: (feedback) => feedback.note, className: "min-w-72 whitespace-normal" },
  {
    header: "When",
    cell: (feedback) => timeAgo(feedback.createdAt),
    className: "whitespace-nowrap text-ink-soft",
  },
];

export const FeedbackTable = ({ search }: { search: string }) => {
  const { rows, ...paging } = usePagedTable(api.reviews.platformNotes, { search });
  return (
    <DataTable
      columns={COLUMNS}
      rows={rows}
      empty={search ? COPY.noResults(search) : COPY.noFeedback}
      paging={paging}
    />
  );
};

"use client";

import type { FunctionReturnType } from "convex/server";
import { api } from "@convex/_generated/api";
import { ACTIVITY_COPY, COPY } from "@constants/copy";
import { usePagedTable } from "@/hooks/usePagedTable";
import { timeAgo } from "@/lib/time";
import { DataTable, type Column } from "../DataTable";

type Failure = FunctionReturnType<typeof api.admin.failures>["page"][number];

const COLUMNS: Column<Failure>[] = [
  {
    header: "Type",
    cell: (failure) => ACTIVITY_COPY[failure.kind] ?? failure.kind,
    className: "whitespace-nowrap font-medium",
  },
  {
    header: "Details",
    cell: (failure) => <span className="text-stop">{failure.detail}</span>,
    className: "min-w-72 whitespace-normal",
  },
  {
    header: "When",
    cell: (failure) => timeAgo(failure.at),
    className: "whitespace-nowrap text-ink-soft",
  },
];

export const FailuresTable = ({ search }: { search: string }) => {
  const { rows, ...paging } = usePagedTable(api.admin.failures, { search });
  return (
    <DataTable
      columns={COLUMNS}
      rows={rows}
      empty={search ? COPY.noResults(search) : COPY.noFailures}
      paging={paging}
    />
  );
};

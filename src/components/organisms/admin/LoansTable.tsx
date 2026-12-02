"use client";

import { api } from "@convex/_generated/api";
import { ACTIVITY_COPY, COPY } from "@constants/copy";
import { usePagedTable } from "@/hooks/usePagedTable";
import { timeAgo } from "@/lib/time";
import { RichText } from "../../atoms/RichText";
import { StatusBadge } from "../../molecules/StatusBadge";
import { DataTable, type Column } from "../DataTable";
import type { Loan } from "../LoanCard";

const COLUMNS: Column<Loan>[] = [
  { header: "Tool", cell: (loan) => <RichText text={loan.toolName} />, className: "font-medium" },
  { header: "Borrower", cell: (loan) => loan.borrowerName },
  { header: "Lender", cell: (loan) => loan.lenderName },
  {
    header: "Dates",
    cell: (loan) => COPY.dateRange(loan.startDate, loan.endDate),
    className: "whitespace-nowrap",
  },
  { header: "Status", cell: (loan) => <StatusBadge status={loan.status} /> },
  { header: "Address", cell: (loan) => loan.address, className: "max-w-48 truncate" },
  {
    header: "Last automation",
    cell: (loan) => {
      const latest = loan.activity[0];
      return latest ? `${ACTIVITY_COPY[latest.kind] ?? latest.kind} ${timeAgo(latest.at)}` : "";
    },
    className: "whitespace-nowrap text-ink-soft",
  },
];

export const LoansTable = ({ search }: { search: string }) => {
  const { rows, ...paging } = usePagedTable(api.loans.all, { search });
  return (
    <DataTable
      columns={COLUMNS}
      rows={rows}
      empty={search ? COPY.noResults(search) : COPY.myRequestsEmpty}
      paging={paging}
    />
  );
};

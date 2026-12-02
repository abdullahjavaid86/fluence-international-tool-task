"use client";

import type { FunctionReturnType } from "convex/server";
import { api } from "@convex/_generated/api";
import { COPY } from "@constants/copy";
import { usePagedTable } from "@/hooks/usePagedTable";
import { RichText } from "../../atoms/RichText";
import { DataTable, type Column } from "../DataTable";
import { RemoveToolButton } from "../RemoveToolButton";

type Listing = FunctionReturnType<typeof api.admin.listings>["page"][number];

const COLUMNS: Column<Listing>[] = [
  { header: "Tool", cell: (tool) => <RichText text={tool.name} />, className: "font-medium" },
  { header: "Category", cell: (tool) => tool.category },
  { header: "Owner", cell: (tool) => tool.ownerName },
  { header: "Upcoming bookings", cell: (tool) => tool.approvedBookings.length },
  {
    header: "Actions",
    cell: (tool) => <RemoveToolButton toolId={tool._id} approvedBookings={tool.approvedBookings} />,
    className: "text-right",
  },
];

export const ListingsTable = ({ search }: { search: string }) => {
  const { rows, ...paging } = usePagedTable(api.admin.listings, { search });
  return (
    <DataTable
      columns={COLUMNS}
      rows={rows}
      empty={search ? COPY.noResults(search) : COPY.publicListEmpty}
      paging={paging}
    />
  );
};

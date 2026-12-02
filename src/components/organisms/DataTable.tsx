import type { ReactNode } from "react";
import { Skeleton } from "../atoms/Skeleton";
import { EmptyState } from "../molecules/EmptyState";
import { Pager } from "../molecules/Pager";

export type Column<T> = { header: string; cell: (row: T) => ReactNode; className?: string };

type Paging = {
  page: number;
  hasPrev: boolean;
  hasNext: boolean;
  prev: () => void;
  next: () => void;
};

type Props<T extends { _id: string }> = {
  columns: Column<T>[];
  rows: T[] | undefined;
  empty: string;
  paging: Paging;
};

const SKELETON_ROWS = [1, 2, 3, 4];

// Scrolls sideways on narrow screens instead of squashing columns.
export const DataTable = <T extends { _id: string }>({
  columns,
  rows,
  empty,
  paging,
}: Props<T>) => (
  <div className="overflow-hidden rounded-xl border border-line bg-panel">
    <div className="overflow-x-auto">
      <table className="w-full min-w-[40rem] text-left text-sm">
        <thead className="border-b border-line bg-board/60 text-xs text-ink-soft">
          <tr>
            {columns.map((column) => (
              <th
                key={column.header}
                scope="col"
                className={`px-4 py-3 font-medium ${column.className ?? ""}`}
              >
                {column.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {rows === undefined &&
            SKELETON_ROWS.map((key) => (
              <tr key={key}>
                <td colSpan={columns.length} className="px-4 py-3">
                  <Skeleton className="h-5" />
                </td>
              </tr>
            ))}
          {rows?.map((row) => (
            <tr key={row._id} className="hover:bg-board/40">
              {columns.map((column) => (
                <td
                  key={column.header}
                  className={`px-4 py-3 align-top whitespace-nowrap ${column.className ?? ""}`}
                >
                  {column.cell(row)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
    {rows?.length === 0 && (
      <div className="p-4">
        <EmptyState>{empty}</EmptyState>
      </div>
    )}
    <Pager
      page={paging.page}
      hasPrev={paging.hasPrev}
      hasNext={paging.hasNext}
      onPrev={paging.prev}
      onNext={paging.next}
    />
  </div>
);

import type { ReactNode } from "react";
import type { UsePaginatedQueryResult } from "convex/react";
import { Skeleton } from "../atoms/Skeleton";
import { EmptyState } from "../molecules/EmptyState";
import { LoadMore } from "../molecules/LoadMore";

const LAYOUTS = {
  tags: {
    grid: "grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4",
    skeleton: "h-44",
  },
  rows: { grid: "grid grid-cols-1 gap-4 lg:grid-cols-2", skeleton: "h-40" },
} as const;

const SKELETONS = [1, 2, 3, 4];

type Props<T> = {
  list: UsePaginatedQueryResult<T>;
  empty: string;
  layout: keyof typeof LAYOUTS;
  render: (item: T) => ReactNode;
};

// One place for loading placeholders, empty states and "Load more" across every app list.
export const PagedList = <T,>({ list, empty, layout, render }: Props<T>) => {
  const { grid, skeleton } = LAYOUTS[layout];
  if (list.status === "LoadingFirstPage")
    return (
      <div className={grid}>
        {SKELETONS.map((key) => (
          <Skeleton key={key} className={skeleton} />
        ))}
      </div>
    );
  if (!list.results.length) return <EmptyState>{empty}</EmptyState>;
  return (
    <>
      <div className={grid}>{list.results.map(render)}</div>
      <LoadMore status={list.status} onLoadMore={list.loadMore} />
    </>
  );
};

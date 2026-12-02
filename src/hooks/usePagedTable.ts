"use client";

import { useState } from "react";
import { useQuery, type PaginatedQueryArgs, type PaginatedQueryReference } from "convex/react";
import type { OptionalRestArgsOrSkip } from "convex/react";
import type { FunctionReturnType } from "convex/server";
import { PAGE_SIZE } from "@constants/app";
import { useMe } from "./useMe";

// Previous/Next paging for admin tables: keeps the cursor of every page visited.
export const usePagedTable = <Q extends PaginatedQueryReference>(
  query: Q,
  args: PaginatedQueryArgs<Q>,
) => {
  const me = useMe();
  const key = JSON.stringify(args);
  const [state, setState] = useState({ key, cursors: [null] as (string | null)[] });
  const cursors = state.key === key ? state.cursors : [null];
  const cursor = cursors.at(-1) ?? null;
  const paginationOpts = { numItems: PAGE_SIZE.admin, cursor };
  const queryArgs = me ? { ...args, paginationOpts } : "skip";
  // Generic paginated refs can't be narrowed to useQuery's rest-arg tuple; the shape is checked by PaginatedQueryArgs.
  const data = useQuery(query, ...([queryArgs] as OptionalRestArgsOrSkip<Q>)) as
    | FunctionReturnType<Q>
    | undefined;

  return {
    rows: data?.page,
    page: cursors.length,
    hasPrev: cursors.length > 1,
    hasNext: Boolean(data && !data.isDone),
    next: () => data && setState({ key, cursors: [...cursors, data.continueCursor] }),
    prev: () => setState({ key, cursors: cursors.slice(0, -1) }),
  };
};

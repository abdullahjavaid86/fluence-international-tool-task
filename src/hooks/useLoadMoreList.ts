"use client";

import {
  usePaginatedQuery,
  type PaginatedQueryArgs,
  type PaginatedQueryReference,
} from "convex/react";
import { PAGE_SIZE } from "@constants/app";
import { useMe } from "./useMe";

type Options = { requireUser?: boolean };

// "Load more" lists for the app; auth-only lists wait until the Convex user row exists.
export const useLoadMoreList = <Q extends PaginatedQueryReference>(
  query: Q,
  args: PaginatedQueryArgs<Q>,
  { requireUser = true }: Options = {},
) => {
  const me = useMe();
  const ready = !requireUser || Boolean(me);
  return usePaginatedQuery(query, ready ? args : "skip", { initialNumItems: PAGE_SIZE.app });
};

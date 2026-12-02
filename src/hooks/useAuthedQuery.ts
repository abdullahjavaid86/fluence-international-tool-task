"use client";

import { useQuery } from "convex/react";
import type { FunctionReference, FunctionReturnType, OptionalRestArgs } from "convex/server";
import { useMe } from "./useMe";

// Waits until the signed-in user exists in Convex, so auth-only queries never throw on first load.
export const useAuthedQuery = <Q extends FunctionReference<"query">>(
  query: Q,
  ...args: OptionalRestArgs<Q>
): FunctionReturnType<Q> | undefined => {
  const me = useMe();
  return useQuery(query, ...(me ? args : (["skip"] as const)));
};

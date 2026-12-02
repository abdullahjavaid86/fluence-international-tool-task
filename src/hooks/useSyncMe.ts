"use client";

import { useEffect } from "react";
import { useConvexAuth, useMutation } from "convex/react";
import { api } from "@convex/_generated/api";

// Creates or refreshes the Convex user row once Clerk auth reaches Convex.
export const useSyncMe = () => {
  const { isAuthenticated } = useConvexAuth();
  const syncMe = useMutation(api.users.syncMe);
  useEffect(() => {
    if (isAuthenticated) void syncMe({});
  }, [isAuthenticated, syncMe]);
};

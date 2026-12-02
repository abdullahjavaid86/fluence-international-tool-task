"use client";

import type { ReactNode } from "react";
import { useAuth } from "@clerk/nextjs";
import { ConvexReactClient } from "convex/react";
import { ConvexProviderWithClerk } from "convex/react-clerk";
import { useSyncMe } from "@/hooks/useSyncMe";
import { ToastProvider } from "./ToastProvider";

const convex = new ConvexReactClient(process.env.NEXT_PUBLIC_CONVEX_URL);

const SyncMe = () => {
  useSyncMe();
  return null;
};

export const AppProviders = ({ children }: { children: ReactNode }) => (
  // oxlint-disable-next-line react/hooks -- Convex's documented API takes Clerk's hook by reference
  <ConvexProviderWithClerk client={convex} useAuth={useAuth}>
    <ToastProvider>
      <SyncMe />
      {children}
    </ToastProvider>
  </ConvexProviderWithClerk>
);

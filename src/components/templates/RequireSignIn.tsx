import type { ReactNode } from "react";
import { auth } from "@clerk/nextjs/server";

// Server-side gate per Clerk's resource-based guidance; Convex still checks every query itself.
export const RequireSignIn = async ({ children }: { children: ReactNode }) => {
  const { userId, redirectToSignIn } = await auth();
  return userId ? children : redirectToSignIn();
};

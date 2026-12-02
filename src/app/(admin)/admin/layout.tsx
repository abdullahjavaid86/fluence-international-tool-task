"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { COPY } from "@constants/copy";
import { PAGES } from "@constants/nav";
import { ROLE } from "@constants/roles";
import { useMe } from "@/hooks/useMe";
import { useToast } from "@/hooks/useToast";
import { Muted } from "@/components/atoms/Muted";
import { AdminShell } from "@/components/templates/AdminShell";

export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  const me = useMe();
  const router = useRouter();
  const toast = useToast();
  const isAdmin = me?.role === ROLE.admin;
  const denied = Boolean(me) && !isAdmin;

  // UX only: Convex already refuses every admin query for non-admins.
  useEffect(() => {
    if (!denied) return;
    toast(COPY.unauthorized);
    router.replace(PAGES.tools);
  }, [denied, toast, router]);

  if (!isAdmin)
    return (
      <main className="flex flex-1 items-center justify-center p-8">
        <Muted>{COPY.loading}</Muted>
      </main>
    );
  return <AdminShell>{children}</AdminShell>;
}

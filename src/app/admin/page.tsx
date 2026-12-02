"use client";

import { useEffect, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { COPY } from "@constants/copy";
import { PAGES } from "@constants/nav";
import { ROLE } from "@constants/roles";
import { useMe } from "@/hooks/useMe";
import { useToast } from "@/hooks/useToast";
import { Muted } from "@/components/atoms/Muted";
import { Tabs } from "@/components/molecules/Tabs";
import {
  AdminFailures,
  AdminFeedback,
  AdminListings,
  AdminLoans,
  AdminMembers,
} from "@/components/organisms/AdminPanels";
import { PageShell } from "@/components/templates/PageShell";

type Tab = keyof typeof COPY.adminTabs;

const PANELS: Record<Tab, () => ReactNode> = {
  loans: AdminLoans,
  tools: AdminListings,
  users: AdminMembers,
  failures: AdminFailures,
  feedback: AdminFeedback,
};

export default function AdminPage() {
  const me = useMe();
  const [tab, setTab] = useState<Tab>("loans");
  const Panel = PANELS[tab];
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

  return (
    <PageShell title={COPY.adminTitle}>
      {isAdmin ? (
        <>
          <Tabs tabs={COPY.adminTabs} active={tab} onChange={setTab} />
          <Panel />
        </>
      ) : (
        <Muted>{COPY.loading}</Muted>
      )}
    </PageShell>
  );
}

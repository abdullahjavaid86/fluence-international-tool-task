"use client";

import { useState, type ReactNode } from "react";
import { COPY } from "@constants/copy";
import { ERRORS } from "@constants/errors";
import { ROLE } from "@constants/roles";
import { useMe } from "@/hooks/useMe";
import { Muted } from "@/components/atoms/Muted";
import { EmptyState } from "@/components/molecules/EmptyState";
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
  if (me === undefined)
    return (
      <PageShell title={COPY.adminTitle}>
        <Muted>{COPY.loading}</Muted>
      </PageShell>
    );
  return (
    <PageShell title={COPY.adminTitle}>
      {me?.role === ROLE.admin ? (
        <>
          <Tabs tabs={COPY.adminTabs} active={tab} onChange={setTab} />
          <Panel />
        </>
      ) : (
        <EmptyState>{ERRORS.adminOnly}</EmptyState>
      )}
    </PageShell>
  );
}

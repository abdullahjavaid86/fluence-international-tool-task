"use client";

import { api } from "@convex/_generated/api";
import { COPY } from "@constants/copy";
import { useAuthedQuery } from "@/hooks/useAuthedQuery";
import { LoanList } from "@/components/organisms/LoanList";
import { PageShell } from "@/components/templates/PageShell";

export default function MyRequestsPage() {
  const loans = useAuthedQuery(api.loans.myRequests, {});
  return (
    <PageShell title={COPY.myRequestsTitle}>
      <LoanList loans={loans} side="borrower" empty={COPY.myRequestsEmpty} />
    </PageShell>
  );
}

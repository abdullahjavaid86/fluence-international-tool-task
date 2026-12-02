"use client";

import { api } from "@convex/_generated/api";
import { COPY } from "@constants/copy";
import { useAuthedQuery } from "@/hooks/useAuthedQuery";
import { LoanList } from "@/components/organisms/LoanList";
import { PageShell } from "@/components/templates/PageShell";

export default function IncomingPage() {
  const loans = useAuthedQuery(api.loans.incoming, {});
  return (
    <PageShell title={COPY.incomingTitle}>
      <LoanList loans={loans} side="lender" empty={COPY.incomingEmpty} />
    </PageShell>
  );
}

import type { FunctionReturnType } from "convex/server";
import type { api } from "@convex/_generated/api";
import { COPY } from "@constants/copy";
import { ActivityList } from "../molecules/ActivityList";
import { RatingSummary } from "../molecules/RatingSummary";
import { StatusBadge } from "../molecules/StatusBadge";
import { TrustedBadge } from "../molecules/TrustedBadge";
import { LoanActions } from "./LoanActions";
import { RichText } from "../atoms/RichText";
import { LoanDetails } from "../molecules/LoanDetails";

export type Loan = FunctionReturnType<typeof api.loans.incoming>["page"][number];
export type Side = "borrower" | "lender" | "admin";

export const LoanCard = ({ loan, side }: { loan: Loan; side: Side }) => (
  <article className="flex flex-col gap-3 rounded-xl border border-line bg-panel p-5 shadow-sm">
    <div className="flex flex-wrap items-baseline justify-between gap-2">
      <h3 className="font-display text-lg font-bold">
        <RichText text={loan.toolName} />
      </h3>
      <StatusBadge status={loan.status} />
    </div>
    <p className="text-sm">
      {loan.startDate} – {loan.endDate}
    </p>
    <div className="flex flex-wrap items-center gap-2 text-sm text-ink-soft">
      {side !== "lender" && (
        <>
          {COPY.lentBy(loan.lenderName)} <TrustedBadge trusted={loan.lenderIsTrusted} />
        </>
      )}
      {side !== "borrower" && (
        <>
          {COPY.requestedBy(loan.borrowerName)}
          <RatingSummary label={COPY.borrowerRatingLabel} rating={loan.borrowerRating} />
        </>
      )}
    </div>
    <LoanDetails
      address={loan.address}
      borrowerNote={loan.borrowerNote}
      lenderNote={loan.lenderNote}
    />
    <ActivityList items={loan.activity} />
    {side !== "admin" && <LoanActions loan={loan} side={side} />}
  </article>
);

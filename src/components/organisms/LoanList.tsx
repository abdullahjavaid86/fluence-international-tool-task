import { COPY } from "@constants/copy";
import { Muted } from "../atoms/Muted";
import { EmptyState } from "../molecules/EmptyState";
import { LoanCard, type Loan, type Side } from "./LoanCard";

type Props = { loans: Loan[] | undefined; side: Side; empty: string };

export const LoanList = ({ loans, side, empty }: Props) => {
  if (!loans) return <Muted>{COPY.loading}</Muted>;
  if (!loans.length) return <EmptyState>{empty}</EmptyState>;
  return (
    <div className="grid gap-4 md:grid-cols-2">
      {loans.map((loan) => (
        <LoanCard key={loan._id} loan={loan} side={side} />
      ))}
    </div>
  );
};

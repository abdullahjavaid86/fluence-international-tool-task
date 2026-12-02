"use client";

import { useState } from "react";
import { useMutation } from "convex/react";
import { api } from "@convex/_generated/api";
import { COPY } from "@constants/copy";
import { LOAN_STATUS } from "@constants/loans";
import { BORROWER_REVIEW_FIELDS, LOAN_REVIEW_FIELDS } from "@constants/reviews";
import { useAction } from "@/hooks/useAction";
import { Button } from "../atoms/Button";
import { ErrorText } from "../molecules/ErrorText";
import type { Loan, Side } from "./LoanCard";
import { ReviewForm } from "./ReviewForm";
import { ApproveLoanForm } from "./ApproveLoanForm";
import { Modal } from "../molecules/Modal";

export const LoanActions = ({ loan, side }: { loan: Loan; side: Side }) => {
  const { run, error, pending } = useAction();
  const [approving, setApproving] = useState(false);
  const decline = useMutation(api.loans.decline);
  const cancel = useMutation(api.loans.cancel);
  const markReturned = useMutation(api.loans.markReturned);
  const reviewLoan = useMutation(api.reviews.reviewLoan);
  const reviewBorrower = useMutation(api.reviews.reviewBorrower);
  const id = { id: loan._id };
  const is = (status: string) => loan.status === status;

  if (is(LOAN_STATUS.returned) && side === "borrower" && !loan.hasLoanReview)
    return (
      <ReviewForm
        title={COPY.reviewLoanTitle}
        fields={LOAN_REVIEW_FIELDS}
        onSubmit={(ratings) => reviewLoan({ loanId: loan._id, ...ratings })}
      />
    );
  if (is(LOAN_STATUS.returned) && side === "lender" && !loan.hasBorrowerReview)
    return (
      <ReviewForm
        title={COPY.reviewBorrowerTitle}
        fields={BORROWER_REVIEW_FIELDS}
        onSubmit={({ borrower }) => reviewBorrower({ loanId: loan._id, ...borrower })}
      />
    );

  return (
    <div className="flex flex-wrap items-center gap-2">
      {side === "lender" && is(LOAN_STATUS.pending) && (
        <>
          <Button disabled={pending} onClick={() => setApproving(true)}>
            {COPY.approve}
          </Button>
          <Button variant="danger" disabled={pending} onClick={() => void run(() => decline(id))}>
            {COPY.decline}
          </Button>
        </>
      )}
      {side === "lender" && is(LOAN_STATUS.approved) && (
        <Button disabled={pending} onClick={() => void run(() => markReturned(id))}>
          {COPY.markReturned}
        </Button>
      )}
      {side === "borrower" && is(LOAN_STATUS.pending) && (
        <Button variant="danger" disabled={pending} onClick={() => void run(() => cancel(id))}>
          {COPY.cancelRequest}
        </Button>
      )}
      <ErrorText message={error} />
      <Modal open={approving} title={COPY.approveTitle} onClose={() => setApproving(false)}>
        {approving && <ApproveLoanForm loanId={loan._id} onDone={() => setApproving(false)} />}
      </Modal>
    </div>
  );
};

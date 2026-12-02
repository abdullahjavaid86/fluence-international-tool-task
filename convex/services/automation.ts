import type { MutationCtx } from "../_generated/server";
import type { Id } from "../_generated/dataModel";
import type { LOAN_EVENT } from "../../constants/loans";

export type LoanEvent = (typeof LOAN_EVENT)[keyof typeof LOAN_EVENT];

// Filled in by the n8n integration task.
export const emitLoanEvent = async (
  _ctx: MutationCtx,
  _loanId: Id<"loans">,
  _event: LoanEvent,
) => {};

import type { MutationCtx } from "../_generated/server";
import { toPlainText, toSafeHtml } from "../lib/richText";
import type { Doc, Id } from "../_generated/dataModel";
import { internal } from "../_generated/api";
import type { LOAN_EVENT } from "../../constants/loans";
import { ACTOR_PARTY, EVENT_RECIPIENT } from "../../constants/notifications";
import { getLoan } from "../repositories/loans";
import { getTool } from "../repositories/tools";
import { getUser } from "../repositories/users";

export type LoanEvent = (typeof LOAN_EVENT)[keyof typeof LOAN_EVENT];

// Splitting on "@" too means a name that fell back to an email never leaks the address.
export const firstName = (name: string) => name.split(/[\s@]/)[0] ?? name;

export const eventKeyFor = (loanId: Id<"loans">, event: LoanEvent) => `${loanId}:${event}`;

export const reminderKeyFor = (loanId: Id<"loans">, date: string) => `${loanId}:reminder:${date}`;

// The other person on the loan, e.g. the borrower when the lender is notified.
export const actorIdFor = (loan: Doc<"loans">, event: LoanEvent) =>
  loan[ACTOR_PARTY[EVENT_RECIPIENT[event]]];

// Only the fields n8n needs to notify one person; no user ids, emails of others, or notes.
export const emitLoanEvent = async (ctx: MutationCtx, loanId: Id<"loans">, event: LoanEvent) => {
  const loan = await getLoan(ctx, loanId);
  if (!loan) return;
  const [recipient, actor, tool] = await Promise.all([
    getUser(ctx, loan[EVENT_RECIPIENT[event]]),
    getUser(ctx, actorIdFor(loan, event)),
    getTool(ctx, loan.toolId),
  ]);
  if (!recipient || !tool) return;
  const payload = {
    eventKey: eventKeyFor(loanId, event),
    event,
    loanId,
    recipient: { email: recipient.email, firstName: firstName(recipient.name) },
    actor: { firstName: firstName(actor?.name ?? "") },
    toolName: toPlainText(tool.name),
    toolNameHtml: toSafeHtml(tool.name),
    startDate: loan.startDate,
    endDate: loan.endDate,
    status: loan.status,
  };
  await ctx.scheduler.runAfter(0, internal.webhooks.deliver, { payload, attempt: 0 });
};

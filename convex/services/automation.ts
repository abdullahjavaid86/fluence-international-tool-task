import type { MutationCtx } from "../_generated/server";
import { toPlainText } from "../lib/richText";
import type { Id } from "../_generated/dataModel";
import { internal } from "../_generated/api";
import type { LOAN_EVENT } from "../../constants/loans";
import { EVENT_RECIPIENT } from "../../constants/notifications";
import { getLoan } from "../repositories/loans";
import { getTool } from "../repositories/tools";
import { getUser } from "../repositories/users";

export type LoanEvent = (typeof LOAN_EVENT)[keyof typeof LOAN_EVENT];

export const firstName = (name: string) => name.split(" ")[0] ?? name;

export const eventKeyFor = (loanId: Id<"loans">, event: LoanEvent) => `${loanId}:${event}`;

export const reminderKeyFor = (loanId: Id<"loans">, date: string) => `${loanId}:reminder:${date}`;

// Only the fields n8n needs to notify one person; no ids of other users, no notes.
export const emitLoanEvent = async (ctx: MutationCtx, loanId: Id<"loans">, event: LoanEvent) => {
  const loan = await getLoan(ctx, loanId);
  if (!loan) return;
  const [recipient, tool] = await Promise.all([
    getUser(ctx, loan[EVENT_RECIPIENT[event]]),
    getTool(ctx, loan.toolId),
  ]);
  if (!recipient || !tool) return;
  const payload = {
    eventKey: eventKeyFor(loanId, event),
    event,
    loanId,
    recipient: { email: recipient.email, firstName: firstName(recipient.name) },
    toolName: toPlainText(tool.name),
    startDate: loan.startDate,
    endDate: loan.endDate,
    status: loan.status,
  };
  await ctx.scheduler.runAfter(0, internal.webhooks.deliver, { payload, attempt: 0 });
};

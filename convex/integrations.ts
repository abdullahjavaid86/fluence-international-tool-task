import { v } from "convex/values";
import { internalMutation, internalQuery } from "./_generated/server";
import { LOAN_EVENTS } from "../constants/loans";
import { literals } from "./lib/validators";
import { overdueLoans } from "./services/loans";
import { notifyLoanEvent, recordReminder, recordWorkflowError } from "./services/notifications";

export const overdue = internalQuery({ args: {}, handler: overdueLoans });

export const notifyEvent = internalMutation({
  args: { loanId: v.id("loans"), event: literals(LOAN_EVENTS) },
  handler: notifyLoanEvent,
});

export const reminder = internalMutation({
  args: { loanId: v.id("loans"), date: v.string(), emailed: v.boolean() },
  handler: recordReminder,
});

export const workflowError = internalMutation({
  args: { workflow: v.string(), executionId: v.string(), message: v.string() },
  handler: recordWorkflowError,
});

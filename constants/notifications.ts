import { LOAN_EVENT } from "./loans";

type LoanEventName = (typeof LOAN_EVENT)[keyof typeof LOAN_EVENT];

export const EVENT_RECIPIENT: Record<LoanEventName, "borrowerId" | "lenderId"> = {
  [LOAN_EVENT.requested]: "lenderId",
  [LOAN_EVENT.approved]: "borrowerId",
  [LOAN_EVENT.declined]: "borrowerId",
  [LOAN_EVENT.cancelled]: "lenderId",
  [LOAN_EVENT.toolRemoved]: "borrowerId",
  [LOAN_EVENT.returned]: "borrowerId",
  [LOAN_EVENT.overdue]: "borrowerId",
};

export const NOTIFICATION_COPY: Record<
  LoanEventName,
  (tool: string) => { title: string; body: string }
> = {
  [LOAN_EVENT.requested]: (tool) => ({
    title: "New borrow request",
    body: `Someone wants to borrow your ${tool}.`,
  }),
  [LOAN_EVENT.approved]: (tool) => ({
    title: "Request approved",
    body: `Your request for the ${tool} was approved.`,
  }),
  [LOAN_EVENT.declined]: (tool) => ({
    title: "Request declined",
    body: `Your request for the ${tool} was declined.`,
  }),
  [LOAN_EVENT.cancelled]: (tool) => ({
    title: "Request cancelled",
    body: `A request for your ${tool} was cancelled.`,
  }),
  [LOAN_EVENT.toolRemoved]: (tool) => ({
    title: "Listing removed",
    body: `The ${tool} was removed, so your booking was cancelled.`,
  }),
  [LOAN_EVENT.returned]: (tool) => ({
    title: "Loan returned",
    body: `The ${tool} was marked as returned. Leave a review!`,
  }),
  [LOAN_EVENT.overdue]: (tool) => ({
    title: "Loan overdue",
    body: `Please return the ${tool}. It's past the end date.`,
  }),
};

export const NOTIFICATION_LIST_LIMIT = 20;
export const REMINDER_DETAIL = {
  emailed: "Reminder emailed",
  inApp: "Reminder sent in-app",
} as const;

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

export const ACTOR_PARTY = { borrowerId: "lenderId", lenderId: "borrowerId" } as const;

type Copy = (tool: string, person: string) => { title: string; body: string };

export const NOTIFICATION_COPY: Record<LoanEventName, Copy> = {
  [LOAN_EVENT.requested]: (tool, person) => ({
    title: "New borrow request",
    body: `${person} wants to borrow your ${tool}.`,
  }),
  [LOAN_EVENT.approved]: (tool, person) => ({
    title: "Request approved",
    body: `${person} approved your request for the ${tool}.`,
  }),
  [LOAN_EVENT.declined]: (tool, person) => ({
    title: "Request declined",
    body: `${person} declined your request for the ${tool}.`,
  }),
  [LOAN_EVENT.cancelled]: (tool, person) => ({
    title: "Request cancelled",
    body: `${person} cancelled their request for your ${tool}.`,
  }),
  [LOAN_EVENT.toolRemoved]: (tool) => ({
    title: "Listing removed",
    body: `The ${tool} was removed, so your booking was cancelled.`,
  }),
  [LOAN_EVENT.returned]: (tool, person) => ({
    title: "Loan returned",
    body: `${person} marked the ${tool} as returned. Leave a review!`,
  }),
  [LOAN_EVENT.overdue]: (tool, person) => ({
    title: "Loan overdue",
    body: `Please return ${person}'s ${tool}. It's past the end date.`,
  }),
};

export const NOTIFICATION_LIST_LIMIT = 20;
export const REMINDER_DETAIL = {
  emailed: "Reminder emailed",
  inApp: "Reminder sent in-app",
} as const;

export const LOAN_STATUS = {
  pending: "pending",
  approved: "approved",
  declined: "declined",
  cancelled: "cancelled",
  returned: "returned",
} as const;
export const LOAN_STATUSES = [
  LOAN_STATUS.pending,
  LOAN_STATUS.approved,
  LOAN_STATUS.declined,
  LOAN_STATUS.cancelled,
  LOAN_STATUS.returned,
] as const;
export const TOOL_STATUS = { available: "available", onLoan: "on_loan" } as const;
export const LOAN_EVENT = {
  requested: "requested",
  approved: "approved",
  declined: "declined",
  cancelled: "cancelled",
  toolRemoved: "tool_removed",
  returned: "returned",
  overdue: "overdue",
} as const;
export const MAX_LOAN_DAYS = 30;
export const ISO_DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

export const MIN_STARS = 1;
export const MAX_STARS = 5;
export const REVIEW_NOTE_MAX_LENGTH = 500;
export const RATING_DECIMALS = 1;

export const LOAN_REVIEW_FIELDS = [
  { key: "lender", label: "Lender rating" },
  { key: "tool", label: "Tool rating" },
  { key: "platform", label: "Platform rating" },
] as const;

export const BORROWER_REVIEW_FIELDS = [{ key: "borrower", label: "Borrower rating" }] as const;

export const APP_NAME = "LendLoop";
export const APP_TAGLINE = "Borrow what you need. Lend what you don't.";
export const APP_DESCRIPTION = "A neighborhood tool-lending board.";
export const TEXT_LIMITS = {
  toolName: 60,
  toolDescription: 500,
  address: 200,
  loanNote: 500,
} as const;
export const RICH_TEXT_TAGS = ["b", "strong", "i", "em", "u"] as const;
export const TOAST_DURATION_MS = 5_000;
export const PAGE_SIZE = { app: 12, admin: 10 } as const;
export const SEARCH_DEBOUNCE_MS = 300;

export const AUTOMATION_KIND = {
  requestNotified: "request_notified",
  reminderSent: "reminder_sent",
  webhookFailed: "webhook_failed",
  workflowFailed: "workflow_failed",
} as const;
export const AUTOMATION_KINDS = [
  AUTOMATION_KIND.requestNotified,
  AUTOMATION_KIND.reminderSent,
  AUTOMATION_KIND.webhookFailed,
  AUTOMATION_KIND.workflowFailed,
] as const;
export const AUTOMATION_STATUS = { success: "success", failed: "failed" } as const;
export const AUTOMATION_STATUSES = [AUTOMATION_STATUS.success, AUTOMATION_STATUS.failed] as const;
export const SIGNATURE_HEADER = "x-lendloop-signature";
export const TIMESTAMP_HEADER = "x-lendloop-timestamp";
export const MAX_SKEW_SECONDS = 300;
export const RETRY_DELAYS_MS = [5_000, 30_000, 120_000] as const;
export const ENV = {
  hmacSecret: "LENDLOOP_HMAC_SECRET",
  webhookUrl: "N8N_WEBHOOK_URL",
} as const;

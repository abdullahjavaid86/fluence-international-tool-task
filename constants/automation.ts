export const AUTOMATION_KIND = {
  requestNotified: "request_notified",
  reminderSent: "reminder_sent",
  webhookDelivered: "webhook_delivered",
  webhookFailed: "webhook_failed",
  workflowFailed: "workflow_failed",
} as const;
export const AUTOMATION_KINDS = [
  AUTOMATION_KIND.requestNotified,
  AUTOMATION_KIND.reminderSent,
  AUTOMATION_KIND.webhookDelivered,
  AUTOMATION_KIND.webhookFailed,
  AUTOMATION_KIND.workflowFailed,
] as const;
export const AUTOMATION_STATUS = { success: "success", failed: "failed" } as const;
export const AUTOMATION_STATUSES = [AUTOMATION_STATUS.success, AUTOMATION_STATUS.failed] as const;

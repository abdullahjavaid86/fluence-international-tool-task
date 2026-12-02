import { v } from "convex/values";
import { internal } from "./_generated/api";
import { internalAction } from "./_generated/server";
import {
  AUTOMATION_KIND,
  AUTOMATION_STATUS,
  ENV,
  RETRY_DELAYS_MS,
  SIGNATURE_HEADER,
  TIMESTAMP_HEADER,
} from "../constants/automation";
import { loanEventPayload } from "./lib/validators";
import { sign } from "./lib/hmac";

const post = async (body: string) => {
  const url = process.env[ENV.webhookUrl];
  const secret = process.env[ENV.hmacSecret];
  if (!url || !secret) throw new Error("n8n webhook is not configured");
  const timestamp = String(Math.floor(Date.now() / 1000));
  const response = await fetch(url, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      [TIMESTAMP_HEADER]: timestamp,
      [SIGNATURE_HEADER]: await sign(secret, timestamp, body),
    },
    body,
  });
  if (!response.ok) throw new Error(`n8n responded with ${response.status}`);
};

export const deliver = internalAction({
  args: { payload: loanEventPayload, attempt: v.number() },
  handler: async (ctx, { payload, attempt }) => {
    try {
      await post(JSON.stringify(payload));
    } catch (error) {
      const delay = RETRY_DELAYS_MS[attempt];
      if (delay !== undefined) {
        await ctx.scheduler.runAfter(delay, internal.webhooks.deliver, {
          payload,
          attempt: attempt + 1,
        });
        return;
      }
      await ctx.runMutation(internal.automation.record, {
        loanId: payload.loanId,
        kind: AUTOMATION_KIND.webhookFailed,
        status: AUTOMATION_STATUS.failed,
        detail: `${payload.event}: ${String(error)}`,
        eventKey: `${payload.eventKey}:webhook_failed`,
      });
    }
  },
});

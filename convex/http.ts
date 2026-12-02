import { httpRouter } from "convex/server";
import { z } from "zod";
import { httpAction, type ActionCtx } from "./_generated/server";
import { internal } from "./_generated/api";
import type { Id } from "./_generated/dataModel";
import { ENV, SIGNATURE_HEADER, TIMESTAMP_HEADER } from "../constants/automation";
import { ISO_DATE_PATTERN, LOAN_EVENTS } from "../constants/loans";
import { HTTP_ROUTES } from "../constants/routes";
import { verify } from "./lib/hmac";

const loanId = z.string().transform((id) => id as Id<"loans">);

const schemas = {
  notification: z.object({ loanId, event: z.enum(LOAN_EVENTS) }),
  reminder: z.object({ loanId, date: z.string().regex(ISO_DATE_PATTERN), emailed: z.boolean() }),
  workflowError: z.object({ workflow: z.string(), executionId: z.string(), message: z.string() }),
};

const json = (data: unknown, status = 200) => Response.json(data, { status });

const parseJson = (body: string): unknown => {
  try {
    return JSON.parse(body);
  } catch {
    return null;
  }
};

// Every n8n call must carry a fresh HMAC signature over `${timestamp}.${body}`.
const signed = <T>(
  schema: z.ZodType<T> | null,
  handle: (ctx: ActionCtx, data: T) => Promise<Response>,
) =>
  httpAction(async (ctx, request) => {
    const body = await request.text();
    const valid = await verify(
      process.env[ENV.hmacSecret] ?? "",
      request.headers.get(TIMESTAMP_HEADER) ?? "",
      body,
      request.headers.get(SIGNATURE_HEADER) ?? "",
      Math.floor(Date.now() / 1000),
    );
    if (!valid) return json({ error: "Invalid signature" }, 401);
    if (!schema) return handle(ctx, undefined as T);
    const parsed = schema.safeParse(parseJson(body));
    return parsed.success ? handle(ctx, parsed.data) : json({ error: "Invalid body" }, 400);
  });

const found = (ok: boolean) => (ok ? json({ ok }) : json({ error: "Loan not found" }, 404));

const http = httpRouter();

http.route({
  path: HTTP_ROUTES.overdueLoans,
  method: "GET",
  handler: signed(null, async (ctx) =>
    json({ loans: await ctx.runQuery(internal.integrations.overdue, {}) }),
  ),
});

http.route({
  path: HTTP_ROUTES.notifications,
  method: "POST",
  handler: signed(schemas.notification, async (ctx, data) =>
    found(await ctx.runMutation(internal.integrations.notifyEvent, data)),
  ),
});

http.route({
  path: HTTP_ROUTES.reminders,
  method: "POST",
  handler: signed(schemas.reminder, async (ctx, data) =>
    found(await ctx.runMutation(internal.integrations.reminder, data)),
  ),
});

http.route({
  path: HTTP_ROUTES.automationErrors,
  method: "POST",
  handler: signed(schemas.workflowError, async (ctx, data) => {
    await ctx.runMutation(internal.integrations.workflowError, data);
    return json({ ok: true });
  }),
});

export default http;

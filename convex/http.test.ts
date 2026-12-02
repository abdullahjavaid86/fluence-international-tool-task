import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { api } from "./_generated/api";
import type { Id } from "./_generated/dataModel";
import { ALL, asUser, setup } from "./test.helpers";
import { sign } from "./lib/hmac";
import { HTTP_ROUTES } from "../constants/routes";
import { AUTOMATION_KIND, SIGNATURE_HEADER, TIMESTAMP_HEADER } from "../constants/automation";
import { LOAN_STATUS } from "../constants/loans";

const SECRET = "s3cret";
const day = (offset: number) =>
  new Date(Date.now() + offset * 86_400_000).toISOString().slice(0, 10);

beforeEach(() => {
  vi.stubEnv("LENDLOOP_HMAC_SECRET", SECRET);
  vi.stubGlobal("fetch", async () => new Response(null, { status: 200 }));
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

const signedInit = async (method: string, body = "") => {
  const ts = String(Math.floor(Date.now() / 1000));
  return {
    method,
    headers: { [TIMESTAMP_HEADER]: ts, [SIGNATURE_HEADER]: await sign(SECRET, ts, body) },
    ...(body ? { body } : {}),
  };
};

const world = async () => {
  const t = setup();
  const lender = await asUser(t, "Lia");
  const borrower = await asUser(t, "Bo Jones");
  const loanId = await t.run(async (ctx) => {
    const toolId = await ctx.db.insert("tools", {
      ownerId: lender.id,
      name: "Drill",
      category: "Power tools",
      condition: "Good",
      description: "",
    });
    const base = { toolId, borrowerId: borrower.id, lenderId: lender.id };
    await ctx.db.insert("loans", {
      ...base,
      startDate: day(-5),
      endDate: day(5),
      status: LOAN_STATUS.approved,
    });
    await ctx.db.insert("loans", {
      ...base,
      startDate: day(-9),
      endDate: day(-6),
      status: LOAN_STATUS.returned,
    });
    return ctx.db.insert("loans", {
      ...base,
      startDate: day(-5),
      endDate: day(-2),
      status: LOAN_STATUS.approved,
    });
  });
  return { t, lender, borrower, loanId };
};

const post = async (t: ReturnType<typeof setup>, path: string, data: unknown) =>
  t.fetch(path, await signedInit("POST", JSON.stringify(data)));

test("rejects unsigned request", async () => {
  const { t } = await world();
  expect((await t.fetch(HTTP_ROUTES.overdueLoans, { method: "GET" })).status).toBe(401);
  const init = await signedInit("POST", '{"a":1}');
  expect((await t.fetch(HTTP_ROUTES.reminders, { ...init, body: '{"a":2}' })).status).toBe(401);
});

test("rejects malformed body", async () => {
  const { t } = await world();
  expect((await post(t, HTTP_ROUTES.reminders, { loanId: 1 })).status).toBe(400);
});

test("overdue endpoint returns only overdue approved loans with minimal fields", async () => {
  const { t, loanId } = await world();
  const response = await t.fetch(HTTP_ROUTES.overdueLoans, await signedInit("GET"));
  expect(await response.json()).toEqual({
    loans: [
      {
        loanId,
        recipient: { email: "bo jones@example.com", firstName: "Bo" },
        actor: { firstName: "Lia" },
        toolName: "Drill",
        toolNameHtml: "Drill",
        endDate: day(-2),
        daysOverdue: 2,
      },
    ],
  });
});

test("notifications is idempotent on eventKey", async () => {
  const { t, lender, loanId } = await world();
  const body = { loanId, event: "requested" };
  expect(await (await post(t, HTTP_ROUTES.notifications, body)).json()).toEqual({
    ok: true,
    created: true,
  });
  expect(await (await post(t, HTTP_ROUTES.notifications, body)).json()).toEqual({
    ok: true,
    created: false,
  });
  const notes = await lender.as.query(api.notifications.list, {});
  expect(notes).toMatchObject([{ title: "New borrow request", read: false }]);
  const events = await t.run((ctx) => ctx.db.query("automationEvents").collect());
  expect(events).toMatchObject([{ kind: AUTOMATION_KIND.requestNotified, loanId }]);
});

test("reminders is idempotent per loan per day", async () => {
  const { t, borrower, loanId } = await world();
  await post(t, HTTP_ROUTES.reminders, { loanId, date: day(0), emailed: true });
  await post(t, HTTP_ROUTES.reminders, { loanId, date: day(0), emailed: true });
  await post(t, HTTP_ROUTES.reminders, { loanId, date: day(1), emailed: false });
  expect(await borrower.as.query(api.notifications.list, {})).toHaveLength(2);
  const [loan] = (await borrower.as.query(api.loans.myRequests, ALL)).page.filter(
    (l) => l._id === loanId,
  );
  expect(loan?.activity.map((a) => a.kind)).toEqual([
    AUTOMATION_KIND.reminderSent,
    AUTOMATION_KIND.reminderSent,
  ]);
});

test("automation-errors recorded once per execution", async () => {
  const { t } = await world();
  const body = { workflow: "Overdue reminders", executionId: "42", message: "SMTP down" };
  await post(t, HTTP_ROUTES.automationErrors, body);
  await post(t, HTTP_ROUTES.automationErrors, body);
  const events = await t.run((ctx) => ctx.db.query("automationEvents").collect());
  expect(events).toMatchObject([
    { kind: AUTOMATION_KIND.workflowFailed, detail: "Overdue reminders: SMTP down" },
  ]);
});

test("user sees only own notifications and can mark them read", async () => {
  const { t, lender, borrower, loanId } = await world();
  await post(t, HTTP_ROUTES.notifications, { loanId, event: "requested" });
  expect(await borrower.as.query(api.notifications.list, {})).toHaveLength(0);
  expect(await lender.as.query(api.notifications.unreadCount, {})).toBe(1);
  await lender.as.mutation(api.notifications.markAllRead, {});
  expect(await lender.as.query(api.notifications.unreadCount, {})).toBe(0);
});

test("unknown loan returns 404", async () => {
  const { t, loanId } = await world();
  await t.run((ctx) => ctx.db.delete("loans", loanId as Id<"loans">));
  expect((await post(t, HTTP_ROUTES.notifications, { loanId, event: "approved" })).status).toBe(
    404,
  );
});

test("overdue endpoint skips loans already reminded today", async () => {
  const { t } = await world();
  const fetchOverdue = async () =>
    (await (await t.fetch(HTTP_ROUTES.overdueLoans, await signedInit("GET"))).json()).loans;
  const [loan] = await fetchOverdue();
  await post(t, HTTP_ROUTES.reminders, { loanId: loan.loanId, date: day(0), emailed: true });
  expect(await fetchOverdue()).toEqual([]);
});

test("malformed loan id returns 404, not 500", async () => {
  const { t } = await world();
  expect(
    (await post(t, HTTP_ROUTES.notifications, { loanId: "not-an-id", event: "approved" })).status,
  ).toBe(404);
  expect(
    (await post(t, HTTP_ROUTES.reminders, { loanId: "nope", date: day(0), emailed: false })).status,
  ).toBe(404);
});

test("in-app notification text uses the plain-text tool name", async () => {
  const { t, lender, loanId } = await world();
  await t.run(async (ctx) => {
    const loan = await ctx.db.get("loans", loanId);
    await ctx.db.patch("tools", loan!.toolId, { name: "Cordless <b>Drill</b>" });
  });
  await post(t, HTTP_ROUTES.notifications, { loanId, event: "requested" });
  const [note] = await lender.as.query(api.notifications.list, {});
  expect(note?.body).toBe("Bo wants to borrow your Cordless Drill.");
});

test("notifications link to the recipient's side and can be marked read one by one", async () => {
  const { t, lender, borrower, loanId } = await world();
  await post(t, HTTP_ROUTES.notifications, { loanId, event: "requested" });
  await post(t, HTTP_ROUTES.notifications, { loanId, event: "approved" });
  const [forLender] = await lender.as.query(api.notifications.list, {});
  const [forBorrower] = await borrower.as.query(api.notifications.list, {});
  expect(forLender?.href).toBe("/incoming");
  expect(forBorrower?.href).toBe("/my-requests");
  await expect(
    borrower.as.mutation(api.notifications.markRead, { id: forLender!._id }),
  ).rejects.toThrow("isn't yours");
  await lender.as.mutation(api.notifications.markRead, { id: forLender!._id });
  expect(await lender.as.query(api.notifications.unreadCount, {})).toBe(0);
  expect(await borrower.as.query(api.notifications.unreadCount, {})).toBe(1);
});

import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { api } from "./_generated/api";
import { asUser, setup } from "./test.helpers";
import { sign } from "./lib/hmac";
import {
  AUTOMATION_KIND,
  AUTOMATION_STATUS,
  SIGNATURE_HEADER,
  TIMESTAMP_HEADER,
} from "../constants/automation";

const drill = {
  name: "Drill",
  category: "Power tools",
  condition: "Good",
  description: "",
} as const;
const day = (offset: number) =>
  new Date(Date.now() + offset * 86_400_000).toISOString().slice(0, 10);
type Call = { url: string; init: RequestInit };

const stubFetch = (status = 200) => {
  const calls: Call[] = [];
  vi.stubGlobal("fetch", async (url: string, init: RequestInit) => {
    calls.push({ url, init });
    return new Response(null, { status });
  });
  return calls;
};

beforeEach(() => {
  vi.useFakeTimers();
  vi.stubEnv("N8N_WEBHOOK_URL", "http://n8n.test/hook");
  vi.stubEnv("LENDLOOP_HMAC_SECRET", "s3cret");
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

const world = async () => {
  const t = setup();
  const lender = await asUser(t, "Lia");
  const borrower = await asUser(t, "Bo");
  const toolId = await lender.as.mutation(api.tools.create, drill);
  const loanId = await borrower.as.mutation(api.loans.request, {
    toolId,
    address: "12 Elm Street",
    startDate: day(1),
    endDate: day(2),
  });
  return { t, lender, borrower, loanId };
};

const bodies = (calls: Call[]) => calls.map((call) => JSON.parse(String(call.init.body)));

test("request notifies the lender with a minimal signed payload", async () => {
  const calls = stubFetch();
  const { t, loanId } = await world();
  await t.finishAllScheduledFunctions(vi.runAllTimers);
  expect(calls).toHaveLength(1);
  const [payload] = bodies(calls);
  expect(Object.keys(payload).toSorted()).toEqual(
    [
      "endDate",
      "event",
      "eventKey",
      "loanId",
      "recipient",
      "startDate",
      "status",
      "toolName",
      "toolNameHtml",
      "actor",
    ].toSorted(),
  );
  expect(payload).toMatchObject({
    event: "requested",
    eventKey: `${loanId}:requested`,
    recipient: { email: "lia@example.com", firstName: "Lia" },
    actor: { firstName: "Bo" },
  });
  const headers = calls[0]!.init.headers as Record<string, string>;
  const ts = headers[TIMESTAMP_HEADER]!;
  expect(headers[SIGNATURE_HEADER]).toBe(await sign("s3cret", ts, String(calls[0]!.init.body)));
});

test("approve notifies the borrower", async () => {
  const calls = stubFetch();
  const { t, lender, loanId } = await world();
  await lender.as.mutation(api.loans.approve, { id: loanId });
  await t.finishAllScheduledFunctions(vi.runAllTimers);
  // Deliveries are independent scheduled jobs, so their order is not guaranteed.
  expect(bodies(calls).map((body) => [body.event, body.recipient.firstName])).toEqual(
    expect.arrayContaining([
      ["requested", "Lia"],
      ["approved", "Bo"],
    ]),
  );
  expect(calls).toHaveLength(2);
});

test("failed delivery retries then records a failure", async () => {
  const calls = stubFetch(500);
  const { t, loanId } = await world();
  await t.finishAllScheduledFunctions(vi.runAllTimers);
  expect(calls).toHaveLength(4);
  const events = await t.run((ctx) => ctx.db.query("automationEvents").collect());
  expect(events).toMatchObject([
    { loanId, kind: AUTOMATION_KIND.webhookFailed, status: AUTOMATION_STATUS.failed },
  ]);
});

test("webhook payload uses the plain-text tool name", async () => {
  const calls = stubFetch();
  const t = setup();
  const lender = await asUser(t, "Lia");
  const borrower = await asUser(t, "Bo");
  const toolId = await lender.as.mutation(api.tools.create, {
    ...drill,
    name: "Cordless <b>Drill</b>",
  });
  await borrower.as.mutation(api.loans.request, {
    toolId,
    address: "12 Elm Street",
    startDate: day(1),
    endDate: day(2),
  });
  await t.finishAllScheduledFunctions(vi.runAllTimers);
  expect(bodies(calls)[0]).toMatchObject({
    toolName: "Cordless Drill",
    toolNameHtml: "Cordless <b>Drill</b>",
  });
});

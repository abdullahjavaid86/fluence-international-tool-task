import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { api, internal } from "./_generated/api";
import { ALL, asUser, setup } from "./test.helpers";
import { ROLE } from "../constants/roles";
import { AUTOMATION_KIND, AUTOMATION_STATUS } from "../constants/automation";
import { LOAN_STATUS } from "../constants/loans";

const tool = (name: string, category: "Power tools" | "Garden" = "Power tools") => ({
  name,
  category,
  condition: "Good" as const,
  description: "",
});
const names = (result: { page: { name: string }[] }) => result.page.map((item) => item.name);
const day = (offset: number) =>
  new Date(Date.now() + offset * 86_400_000).toISOString().slice(0, 10);
const find = (search: string) => ({ ...ALL, search });

beforeEach(() => {
  vi.useFakeTimers();
  vi.stubGlobal("fetch", async () => new Response(null, { status: 200 }));
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

const world = async () => {
  const t = setup();
  const lia = await asUser(t, "Lia");
  const bo = await asUser(t, "Bo");
  const admin = await asUser(t, "Ada", ROLE.admin);
  const drill = await lia.as.mutation(api.tools.create, tool("Cordless Drill"));
  await lia.as.mutation(api.tools.create, tool("Garden Rake", "Garden"));
  await lia.as.mutation(api.tools.create, tool("Hedge Trimmer", "Garden"));
  const loanId = await bo.as.mutation(api.loans.request, {
    toolId: drill,
    startDate: day(1),
    endDate: day(2),
    address: "12 Elm Street",
  });
  return { t, lia, bo, admin, loanId };
};

test("tool lists page with a cursor", async () => {
  const { bo } = await world();
  const first = await bo.as.query(api.tools.listAll, {
    paginationOpts: { numItems: 2, cursor: null },
  });
  expect(first.page).toHaveLength(2);
  expect(first.isDone).toBe(false);
  const rest = await bo.as.query(api.tools.listAll, {
    paginationOpts: { numItems: 2, cursor: first.continueCursor },
  });
  expect(rest.page).toHaveLength(1);
  expect(rest.isDone).toBe(true);
});

test("tools search by name everywhere, with category and owner filters", async () => {
  const { t, lia, bo } = await world();
  expect(names(await t.query(api.tools.listPublic, find("drill")))).toEqual(["Cordless Drill"]);
  expect(
    names(await bo.as.query(api.tools.listAll, { ...find("garden"), category: "Garden" })),
  ).toEqual(["Garden Rake"]);
  expect(names(await lia.as.query(api.tools.mine, find("trimmer")))).toEqual(["Hedge Trimmer"]);
  expect(names(await bo.as.query(api.tools.mine, find("drill")))).toEqual([]);
});

test("loans search by tool and people names, only within the caller's side", async () => {
  const { lia, bo, admin } = await world();
  expect((await bo.as.query(api.loans.myRequests, find("drill"))).page).toHaveLength(1);
  expect((await bo.as.query(api.loans.myRequests, find("rake"))).page).toHaveLength(0);
  expect((await lia.as.query(api.loans.incoming, find("bo"))).page).toHaveLength(1);
  expect((await lia.as.query(api.loans.myRequests, find("drill"))).page).toHaveLength(0);
  expect((await admin.as.query(api.loans.all, find("lia"))).page).toHaveLength(1);
});

test("admin tables search members, listings, failures and feedback", async () => {
  const { t, admin, lia, loanId } = await world();
  expect((await admin.as.query(api.admin.members, find("bo@example.com"))).page).toMatchObject([
    { name: "Bo" },
  ]);
  expect((await admin.as.query(api.admin.listings, find("rake"))).page).toMatchObject([
    { name: "Garden Rake" },
  ]);
  await t.mutation(internal.automation.record, {
    kind: AUTOMATION_KIND.workflowFailed,
    status: AUTOMATION_STATUS.failed,
    detail: "Overdue reminders: SMTP down",
    eventKey: "workflow:1",
  });
  expect((await admin.as.query(api.admin.failures, find("smtp"))).page).toHaveLength(1);
  expect((await admin.as.query(api.admin.failures, find("webhook"))).page).toHaveLength(0);
  await t.run((ctx) => ctx.db.patch("loans", loanId, { status: LOAN_STATUS.returned }));
  const bo = t.withIdentity({ subject: "clerk_Bo" });
  await bo.mutation(api.reviews.reviewLoan, {
    loanId,
    lender: { stars: 5, note: "" },
    tool: { stars: 5, note: "" },
    platform: { stars: 4, note: "Lovely neighbors" },
  });
  expect((await admin.as.query(api.reviews.platformNotes, find("lovely"))).page).toHaveLength(1);
  expect(
    await lia.as.query(api.reviews.platformNotes, ALL).catch((e: Error) => e.message),
  ).toContain("Only admins");
});

test("backfill makes rows created before search searchable", async () => {
  const { t, admin, loanId } = await world();
  await t.run(async (ctx) => {
    await ctx.db.patch("loans", loanId, { searchText: undefined });
    for (const user of await ctx.db.query("users").collect())
      await ctx.db.patch("users", user._id, { searchText: undefined });
  });
  expect((await admin.as.query(api.loans.all, find("drill"))).page).toHaveLength(0);
  await t.mutation(internal.migrations.backfillSearchText, {});
  expect((await admin.as.query(api.loans.all, find("drill"))).page).toHaveLength(1);
  expect((await admin.as.query(api.admin.members, find("lia"))).page).toHaveLength(1);
});

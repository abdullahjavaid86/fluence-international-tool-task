import { expect, test } from "vitest";
import { api } from "./_generated/api";
import { ALL, asUser, setup } from "./test.helpers";
import { ROLE } from "../constants/roles";
import { LOAN_STATUS, TOOL_STATUS } from "../constants/loans";

const drill = {
  name: "Drill",
  category: "Power tools",
  condition: "Good",
  description: "",
} as const;
const ADDRESS = "12 Elm Street";
const day = (offset: number) =>
  new Date(Date.now() + offset * 86_400_000).toISOString().slice(0, 10);

const world = async () => {
  const t = setup();
  const lender = await asUser(t, "Lia");
  const borrower = await asUser(t, "Bo");
  const toolId = await lender.as.mutation(api.tools.create, drill);
  const request = (who = borrower, startDate = day(1), endDate = day(3)) =>
    who.as.mutation(api.loans.request, { toolId, startDate, endDate, address: ADDRESS });
  return { t, lender, borrower, toolId, request };
};

test("cannot request own tool", async () => {
  const { lender, request } = await world();
  await expect(request(lender)).rejects.toThrow("your own tool");
});

test("rejects invalid range", async () => {
  const { request, borrower } = await world();
  await expect(request(borrower, day(3), day(1))).rejects.toThrow("end date");
  await expect(request(borrower, day(-2), day(1))).rejects.toThrow("past");
  await expect(request(borrower, "tomorrow", day(1))).rejects.toThrow("date");
  const nextYear = new Date().getUTCFullYear() + 1;
  await expect(request(borrower, `${nextYear}-02-30`, `${nextYear}-03-02`)).rejects.toThrow(
    "valid date",
  );
});

test("only lender can approve", async () => {
  const { borrower, lender, request } = await world();
  const id = await request();
  await expect(borrower.as.mutation(api.loans.approve, { id })).rejects.toThrow("isn't yours");
  await lender.as.mutation(api.loans.approve, { id });
  const [loan] = (await borrower.as.query(api.loans.myRequests, ALL)).page;
  expect(loan).toMatchObject({
    status: LOAN_STATUS.approved,
    toolName: "Drill",
    lenderName: "Lia",
  });
});

test("rejects overlapping approval", async () => {
  const { t, lender, request } = await world();
  const other = await asUser(t, "Oz");
  const first = await request();
  const second = await request(other, day(2), day(4));
  await lender.as.mutation(api.loans.approve, { id: first });
  await expect(lender.as.mutation(api.loans.approve, { id: second })).rejects.toThrow("overlap");
});

test("lender can decline pending", async () => {
  const { lender, request } = await world();
  const id = await request();
  await lender.as.mutation(api.loans.decline, { id });
  await expect(lender.as.mutation(api.loans.approve, { id })).rejects.toThrow("can't be changed");
});

test("borrower can cancel pending", async () => {
  const { borrower, lender, request } = await world();
  const id = await request();
  await expect(lender.as.mutation(api.loans.cancel, { id })).rejects.toThrow("isn't yours");
  await borrower.as.mutation(api.loans.cancel, { id });
  const [loan] = (await lender.as.query(api.loans.incoming, ALL)).page;
  expect(loan?.status).toBe(LOAN_STATUS.cancelled);
});

test("only lender can mark returned and only when approved", async () => {
  const { borrower, lender, request } = await world();
  const id = await request(borrower, day(0), day(2));
  await expect(lender.as.mutation(api.loans.markReturned, { id })).rejects.toThrow(
    "can't be changed",
  );
  await lender.as.mutation(api.loans.approve, { id });
  await expect(borrower.as.mutation(api.loans.markReturned, { id })).rejects.toThrow("isn't yours");
  await lender.as.mutation(api.loans.markReturned, { id });
  const [loan] = (await borrower.as.query(api.loans.myRequests, ALL)).page;
  expect(loan?.status).toBe(LOAN_STATUS.returned);
});

test("admin sees all loans, user cannot call all", async () => {
  const { t, borrower, request } = await world();
  await request();
  const admin = await asUser(t, "Ada", ROLE.admin);
  expect((await admin.as.query(api.loans.all, ALL)).page).toHaveLength(1);
  await expect(borrower.as.query(api.loans.all, ALL)).rejects.toThrow("Only admins");
});

test("myRequests and incoming only return own loans", async () => {
  const { t, request } = await world();
  await request();
  const stranger = await asUser(t, "Zed");
  expect((await stranger.as.query(api.loans.myRequests, ALL)).page).toHaveLength(0);
  expect((await stranger.as.query(api.loans.incoming, ALL)).page).toHaveLength(0);
});

test("tool shows on loan while an approved loan has started", async () => {
  const { lender, request, borrower } = await world();
  const id = await request(borrower, day(0), day(2));
  await lender.as.mutation(api.loans.approve, { id });
  const [tool] = (await lender.as.query(api.tools.mine, ALL)).page;
  expect(tool?.status).toBe(TOOL_STATUS.onLoan);
});

test("remove blocked while on loan", async () => {
  const { lender, request, borrower, toolId } = await world();
  const id = await request(borrower, day(0), day(2));
  await lender.as.mutation(api.loans.approve, { id });
  await expect(
    lender.as.mutation(api.tools.remove, { id: toolId, cancelApprovedBookings: true }),
  ).rejects.toThrow("lent out");
});

test("remove needs confirmation to cancel a future approved booking, for admins too", async () => {
  const { t, lender, request, borrower, toolId } = await world();
  const id = await request(borrower, day(5), day(6));
  await lender.as.mutation(api.loans.approve, { id });
  const admin = await asUser(t, "Ada", ROLE.admin);
  for (const who of [lender, admin])
    await expect(who.as.mutation(api.tools.remove, { id: toolId })).rejects.toThrow(
      `approved booking from ${day(5)} to ${day(6)}`,
    );
});

test("confirmed remove cancels pending and future approved bookings", async () => {
  const { lender, request, borrower, toolId } = await world();
  const pending = await request(borrower, day(1), day(2));
  const upcoming = await request(borrower, day(5), day(6));
  await lender.as.mutation(api.loans.approve, { id: upcoming });
  await lender.as.mutation(api.tools.remove, { id: toolId, cancelApprovedBookings: true });
  const loans = (await borrower.as.query(api.loans.myRequests, ALL)).page;
  expect(loans.map((loan) => loan.status)).toEqual([LOAN_STATUS.cancelled, LOAN_STATUS.cancelled]);
  expect(loans.map((loan) => loan._id).toSorted()).toEqual([pending, upcoming].toSorted());
});

test("remove without bookings needs no confirmation", async () => {
  const { lender, request, borrower, toolId } = await world();
  const pending = await request(borrower, day(1), day(2));
  await lender.as.mutation(api.tools.remove, { id: toolId });
  expect((await borrower.as.query(api.loans.myRequests, ALL)).page).toMatchObject([
    { _id: pending, status: LOAN_STATUS.cancelled },
  ]);
});

test("listings expose future approved bookings for the confirm dialog", async () => {
  const { t, lender, request, borrower } = await world();
  const id = await request(borrower, day(5), day(6));
  await lender.as.mutation(api.loans.approve, { id });
  await request(borrower, day(8), day(9));
  const admin = await asUser(t, "Ada", ROLE.admin);
  const [mine] = (await lender.as.query(api.tools.mine, ALL)).page;
  const [listed] = (await admin.as.query(api.admin.listings, ALL)).page;
  for (const tool of [mine, listed])
    expect(tool?.approvedBookings).toEqual([{ startDate: day(5), endDate: day(6) }]);
});

test("rejects approving a request whose dates have passed", async () => {
  const { t, lender, borrower, toolId } = await world();
  const id = await t.run((ctx) =>
    ctx.db.insert("loans", {
      toolId,
      borrowerId: borrower.id,
      lenderId: lender.id,
      startDate: day(-4),
      endDate: day(-1),
      status: LOAN_STATUS.pending,
    }),
  );
  await expect(lender.as.mutation(api.loans.approve, { id })).rejects.toThrow("already passed");
});

test("cannot mark returned before the loan starts", async () => {
  const { lender, request } = await world();
  const id = await request();
  await lender.as.mutation(api.loans.approve, { id });
  await expect(lender.as.mutation(api.loans.markReturned, { id })).rejects.toThrow(
    "hasn't started",
  );
});

test("loan lists hide internal user ids", async () => {
  const { borrower, request } = await world();
  await request();
  const [loan] = (await borrower.as.query(api.loans.myRequests, ALL)).page;
  expect(loan).not.toHaveProperty("borrowerId");
  expect(loan).not.toHaveProperty("lenderId");
});

test("borrower cannot cancel an approved request", async () => {
  const { borrower, lender, request } = await world();
  const id = await request();
  await lender.as.mutation(api.loans.approve, { id });
  await expect(borrower.as.mutation(api.loans.cancel, { id })).rejects.toThrow("can't be changed");
});

test("request requires an address and keeps the borrower's note", async () => {
  const { borrower, lender, toolId } = await world();
  const ask = (address: string, note?: string) =>
    borrower.as.mutation(api.loans.request, {
      toolId,
      startDate: day(1),
      endDate: day(2),
      address,
      ...(note === undefined ? {} : { note }),
    });
  await expect(ask("   ")).rejects.toThrow("Address is required");
  await expect(ask("x".repeat(300))).rejects.toThrow("too long");
  await ask("  12 Elm Street  ", "Pick up after 6pm");
  const [loan] = (await lender.as.query(api.loans.incoming, ALL)).page;
  expect(loan).toMatchObject({
    address: "12 Elm Street",
    borrowerNote: "Pick up after 6pm",
    lenderNote: "",
  });
});

test("approval note is shown to the borrower and the lender", async () => {
  const { borrower, lender, request } = await world();
  const id = await request();
  await lender.as.mutation(api.loans.approve, { id, note: "Key is under the mat" });
  const [mine] = (await borrower.as.query(api.loans.myRequests, ALL)).page;
  const [theirs] = (await lender.as.query(api.loans.incoming, ALL)).page;
  for (const loan of [mine, theirs])
    expect(loan).toMatchObject({
      address: ADDRESS,
      borrowerNote: "",
      lenderNote: "Key is under the mat",
    });
});

test("rejects a request that overlaps an approved booking", async () => {
  const { t, lender, request } = await world();
  const other = await asUser(t, "Oz");
  const first = await request();
  await lender.as.mutation(api.loans.approve, { id: first });
  await expect(request(other, day(2), day(5))).rejects.toThrow(`${day(1)} to ${day(3)}`);
  await expect(request(other, day(4), day(6))).resolves.toBeDefined();
});

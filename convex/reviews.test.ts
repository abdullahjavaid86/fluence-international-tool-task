import { expect, test } from "vitest";
import { api } from "./_generated/api";
import { ALL, asUser, setup } from "./test.helpers";
import { ROLE } from "../constants/roles";

const drill = {
  name: "Drill",
  category: "Power tools",
  condition: "Good",
  description: "",
} as const;
const day = (offset: number) =>
  new Date(Date.now() + offset * 86_400_000).toISOString().slice(0, 10);
const rate = (stars: number) => ({ stars, note: "" });
const full = (stars = 5) => ({ lender: rate(stars), tool: rate(stars - 1), platform: rate(stars) });

const world = async ({ returned = true } = {}) => {
  const t = setup();
  const lender = await asUser(t, "Lia");
  const borrower = await asUser(t, "Bo");
  const toolId = await lender.as.mutation(api.tools.create, drill);
  const loanId = await borrower.as.mutation(api.loans.request, {
    toolId,
    address: "12 Elm Street",
    startDate: day(0),
    endDate: day(1),
  });
  await lender.as.mutation(api.loans.approve, { id: loanId });
  if (returned) await lender.as.mutation(api.loans.markReturned, { id: loanId });
  return { t, lender, borrower, loanId };
};

test("borrower reviews returned loan once", async () => {
  const { borrower, loanId } = await world();
  await borrower.as.mutation(api.reviews.reviewLoan, { loanId, ...full() });
  await expect(borrower.as.mutation(api.reviews.reviewLoan, { loanId, ...full() })).rejects.toThrow(
    "already",
  );
});

test("rejects review before return", async () => {
  const { borrower, loanId } = await world({ returned: false });
  await expect(borrower.as.mutation(api.reviews.reviewLoan, { loanId, ...full() })).rejects.toThrow(
    "returned",
  );
});

test("rejects stars outside 1-5", async () => {
  const { borrower, loanId } = await world();
  await expect(
    borrower.as.mutation(api.reviews.reviewLoan, { loanId, ...full(6) }),
  ).rejects.toThrow("stars");
  await expect(
    borrower.as.mutation(api.reviews.reviewLoan, { loanId, ...full(5), tool: rate(0) }),
  ).rejects.toThrow("stars");
});

test("lender reviews borrower once", async () => {
  const { lender, loanId } = await world();
  await lender.as.mutation(api.reviews.reviewBorrower, { loanId, ...rate(4) });
  await expect(
    lender.as.mutation(api.reviews.reviewBorrower, { loanId, ...rate(4) }),
  ).rejects.toThrow("already");
  const [loan] = (await lender.as.query(api.loans.incoming, ALL)).page;
  expect(loan).toMatchObject({ borrowerRating: { average: 4, count: 1 }, hasBorrowerReview: true });
});

test("stranger cannot review", async () => {
  const { t, loanId } = await world();
  const zed = await asUser(t, "Zed");
  await expect(zed.as.mutation(api.reviews.reviewLoan, { loanId, ...full() })).rejects.toThrow(
    "isn't yours",
  );
  await expect(zed.as.mutation(api.reviews.reviewBorrower, { loanId, ...rate(3) })).rejects.toThrow(
    "isn't yours",
  );
});

test("averages appear on public list without notes", async () => {
  const { t, borrower, loanId } = await world();
  await borrower.as.mutation(api.reviews.reviewLoan, {
    loanId,
    lender: { stars: 5, note: "Lovely" },
    tool: { stars: 3, note: "Dusty" },
    platform: { stars: 4, note: "Neat" },
  });
  const [tool] = (await t.query(api.tools.listPublic, ALL)).page;
  expect(tool).toMatchObject({
    toolRating: { average: 3, count: 1 },
    lenderRating: { average: 5, count: 1 },
  });
  expect(JSON.stringify(tool)).not.toContain("Dusty");
  expect(await t.query(api.reviews.platformSummary, {})).toEqual({ average: 4, count: 1 });
});

test("platform notes are admin only", async () => {
  const { t, borrower, loanId } = await world();
  await borrower.as.mutation(api.reviews.reviewLoan, {
    loanId,
    ...full(),
    platform: { stars: 4, note: "Neat" },
  });
  await expect(borrower.as.query(api.reviews.platformNotes, ALL)).rejects.toThrow("Only admins");
  const admin = await asUser(t, "Ada", ROLE.admin);
  expect((await admin.as.query(api.reviews.platformNotes, ALL)).page).toMatchObject([
    { stars: 4, note: "Neat" },
  ]);
});

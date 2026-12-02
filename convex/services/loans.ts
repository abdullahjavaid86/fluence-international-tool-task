import type { MutationCtx, QueryCtx } from "../_generated/server";
import { toPlainText, toSafeHtml } from "../lib/richText";
import type { Doc, Id } from "../_generated/dataModel";
import { ERRORS } from "../../constants/errors";
import {
  ACTIVITY_LIMIT,
  ISO_DATE_PATTERN,
  LOAN_EVENT,
  LOAN_STATUS,
  MAX_LOAN_DAYS,
} from "../../constants/loans";
import { requireAdmin, requireUser } from "../lib/auth";
import { fail } from "../lib/errors";
import { cleanText } from "../lib/text";
import { TEXT_LIMITS } from "../../constants/app";
import { daysBetween, overlaps, today } from "../lib/dates";
import { getTool } from "../repositories/tools";
import { getUser } from "../repositories/users";
import {
  getLoan,
  insertLoan,
  listLoansByStatus,
  listLoansForTool,
  setLenderNote,
  setLoanStatus,
  pageLoans,
} from "../repositories/loans";
import { emitLoanEvent, firstName, reminderKeyFor, type LoanEvent } from "./automation";
import { findEventByKey, listEventsForLoan } from "../repositories/automationEvents";
import { isToolOut, requireTool } from "./shared";
import { mapPage, searchTerm, type PagedArgs } from "../lib/paging";
import { loanSearchText } from "./searchText";
import { borrowerRating } from "./ratings";
import { findBorrowerReview, findLoanReview } from "../repositories/reviews";

type Loan = Doc<"loans">;
type Party = "borrowerId" | "lenderId";
type Range = { startDate: string; endDate: string };

// Round-trip rejects impossible days like Feb 30 that Date.parse silently rolls over.
const isDate = (value: string) =>
  ISO_DATE_PATTERN.test(value) &&
  !Number.isNaN(Date.parse(value)) &&
  new Date(value).toISOString().startsWith(value);
const isPending = (loan: Loan) => loan.status === LOAN_STATUS.pending;
const isApproved = (loan: Loan) => loan.status === LOAN_STATUS.approved;

const validateRange = ({ startDate, endDate }: Range) => {
  if (!isDate(startDate) || !isDate(endDate)) fail(ERRORS.badDate);
  if (endDate < startDate) fail(ERRORS.endBeforeStart);
  if (startDate < today()) fail(ERRORS.pastStart);
  if (daysBetween(startDate, endDate) >= MAX_LOAN_DAYS) fail(ERRORS.tooManyDays(MAX_LOAN_DAYS));
};

const requireParty = async (ctx: QueryCtx, id: Id<"loans">, party: Party) => {
  const user = await requireUser(ctx);
  const loan = (await getLoan(ctx, id)) ?? fail(ERRORS.notFound);
  return loan[party] === user._id ? loan : fail(ERRORS.forbidden);
};

const moveLoan = async (ctx: MutationCtx, loan: Loan, status: Loan["status"], event: LoanEvent) => {
  await setLoanStatus(ctx, loan._id, status);
  await emitLoanEvent(ctx, loan._id, event);
};

const transition = async (
  ctx: MutationCtx,
  id: Id<"loans">,
  party: Party,
  allowed: (loan: Loan) => boolean,
  status: Loan["status"],
  event: LoanEvent,
) => {
  const loan = await requireParty(ctx, id, party);
  if (!allowed(loan)) fail(ERRORS.wrongStatus);
  await moveLoan(ctx, loan, status, event);
};

const describeLoan = async (ctx: QueryCtx, loan: Loan) => {
  const [tool, borrower, lender] = await Promise.all([
    getTool(ctx, loan.toolId),
    getUser(ctx, loan.borrowerId),
    getUser(ctx, loan.lenderId),
  ]);
  return {
    _id: loan._id,
    startDate: loan.startDate,
    endDate: loan.endDate,
    status: loan.status,
    address: loan.address ?? "",
    borrowerNote: loan.borrowerNote ?? "",
    lenderNote: loan.lenderNote ?? "",
    toolName: tool?.name ?? "",
    borrowerName: borrower?.name ?? "",
    lenderName: lender?.name ?? "",
    lenderIsTrusted: lender?.isTrustedLender ?? false,
    borrowerRating: await borrowerRating(ctx, loan.borrowerId),
    hasLoanReview: (await findLoanReview(ctx, loan._id)) !== null,
    hasBorrowerReview: (await findBorrowerReview(ctx, loan._id)) !== null,
    activity: (await listEventsForLoan(ctx, loan._id))
      .slice(0, ACTIVITY_LIMIT)
      .map((event) => ({ kind: event.kind, status: event.status, at: event._creationTime })),
  };
};

const findApprovedClash = async (ctx: QueryCtx, range: Range & { toolId: Id<"tools"> }) =>
  (await listLoansForTool(ctx, range.toolId)).find(
    (other) => isApproved(other) && overlaps(other, range),
  );

type LoanRequest = Range & { toolId: Id<"tools">; address: string; note?: string };

export const requestLoan = async (ctx: MutationCtx, { note = "", ...args }: LoanRequest) => {
  const user = await requireUser(ctx);
  const tool = await requireTool(ctx, args.toolId);
  if (tool.ownerId === user._id) fail(ERRORS.ownTool);
  validateRange(args);
  const clash = await findApprovedClash(ctx, args);
  if (clash) fail(ERRORS.alreadyBooked(clash.startDate, clash.endDate));
  const id = await insertLoan(ctx, {
    ...args,
    address: cleanText(args.address, "Address", TEXT_LIMITS.address),
    borrowerNote: cleanText(note, "Note", TEXT_LIMITS.loanNote, false),
    borrowerId: user._id,
    lenderId: tool.ownerId,
    status: LOAN_STATUS.pending,
    searchText: await loanSearchText(ctx, {
      ...args,
      borrowerId: user._id,
      lenderId: tool.ownerId,
    }),
  });
  await emitLoanEvent(ctx, id, LOAN_EVENT.requested);
  return id;
};

export const approveLoan = async (ctx: MutationCtx, id: Id<"loans">, note: string) => {
  const loan = await requireParty(ctx, id, "lenderId");
  if (!isPending(loan)) fail(ERRORS.wrongStatus);
  if (loan.endDate < today()) fail(ERRORS.datesPassed);
  if (await findApprovedClash(ctx, loan)) fail(ERRORS.overlap);
  await setLenderNote(ctx, loan._id, cleanText(note, "Note", TEXT_LIMITS.loanNote, false));
  await moveLoan(ctx, loan, LOAN_STATUS.approved, LOAN_EVENT.approved);
};

export const declineLoan = (ctx: MutationCtx, id: Id<"loans">) =>
  transition(ctx, id, "lenderId", isPending, LOAN_STATUS.declined, LOAN_EVENT.declined);

export const cancelLoan = (ctx: MutationCtx, id: Id<"loans">) =>
  transition(ctx, id, "borrowerId", isPending, LOAN_STATUS.cancelled, LOAN_EVENT.cancelled);

export const returnLoan = async (ctx: MutationCtx, id: Id<"loans">) => {
  const loan = await requireParty(ctx, id, "lenderId");
  if (!isApproved(loan)) fail(ERRORS.wrongStatus);
  if (loan.startDate > today()) fail(ERRORS.notStarted);
  await moveLoan(ctx, loan, LOAN_STATUS.returned, LOAN_EVENT.returned);
};

// Upcoming approved bookings are only cancelled when the caller explicitly confirmed it.
export const cancelLoansForTool = async (
  ctx: MutationCtx,
  toolId: Id<"tools">,
  cancelApproved: boolean,
) => {
  if (await isToolOut(ctx, toolId)) fail(ERRORS.toolOut);
  const upcoming = (await listLoansForTool(ctx, toolId)).filter(
    (loan) => isPending(loan) || isApproved(loan),
  );
  const booked = upcoming.find(isApproved);
  if (booked && !cancelApproved) fail(ERRORS.hasApprovedBooking(booked.startDate, booked.endDate));
  for (const loan of upcoming)
    await moveLoan(ctx, loan, LOAN_STATUS.cancelled, LOAN_EVENT.toolRemoved);
};

const describePage = async (
  ctx: QueryCtx,
  side: Parameters<typeof pageLoans>[1],
  args: PagedArgs,
) =>
  mapPage(await pageLoans(ctx, side, searchTerm(args.search), args.paginationOpts), (loan) =>
    describeLoan(ctx, loan),
  );

export const borrowerLoans = async (ctx: QueryCtx, args: PagedArgs) =>
  describePage(ctx, { borrowerId: (await requireUser(ctx))._id }, args);

export const lenderLoans = async (ctx: QueryCtx, args: PagedArgs) =>
  describePage(ctx, { lenderId: (await requireUser(ctx))._id }, args);

export const everyLoan = async (ctx: QueryCtx, args: PagedArgs) => {
  await requireAdmin(ctx);
  return describePage(ctx, {}, args);
};

const remindedToday = async (ctx: QueryCtx, loan: Loan) =>
  (await findEventByKey(ctx, reminderKeyFor(loan._id, today()))) !== null;

// Loans already reminded today are skipped, so re-running the workflow never emails twice.
export const overdueLoans = async (ctx: QueryCtx) => {
  const late = (await listLoansByStatus(ctx, LOAN_STATUS.approved)).filter(
    (loan) => loan.endDate < today(),
  );
  const reminded = await Promise.all(late.map((loan) => remindedToday(ctx, loan)));
  return await Promise.all(
    late
      .filter((_, i) => !reminded[i])
      .map(async (loan) => {
        const [borrower, lender, tool] = await Promise.all([
          getUser(ctx, loan.borrowerId),
          getUser(ctx, loan.lenderId),
          getTool(ctx, loan.toolId),
        ]);
        return {
          loanId: loan._id,
          recipient: { email: borrower?.email ?? "", firstName: firstName(borrower?.name ?? "") },
          actor: { firstName: firstName(lender?.name ?? "") },
          toolName: toPlainText(tool?.name ?? ""),
          toolNameHtml: toSafeHtml(tool?.name ?? ""),
          endDate: loan.endDate,
          daysOverdue: daysBetween(loan.endDate, today()),
        };
      }),
  );
};

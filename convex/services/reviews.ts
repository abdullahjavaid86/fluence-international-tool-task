import type { MutationCtx, QueryCtx } from "../_generated/server";
import type { Id } from "../_generated/dataModel";
import { ERRORS } from "../../constants/errors";
import { LOAN_STATUS } from "../../constants/loans";
import { MAX_STARS, MIN_STARS, REVIEW_NOTE_MAX_LENGTH } from "../../constants/reviews";
import { requireAdmin, requireUser } from "../lib/auth";
import { fail } from "../lib/errors";
import { cleanText } from "../lib/text";
import { mapPage, searchTerm, type PagedArgs } from "../lib/paging";
import { getLoan } from "../repositories/loans";
import {
  findBorrowerReview,
  findLoanReview,
  insertBorrowerReview,
  insertLoanReview,
  pageLoanReviews,
} from "../repositories/reviews";

type Rating = { stars: number; note: string };
type LoanReviewInput = { loanId: Id<"loans">; lender: Rating; tool: Rating; platform: Rating };

const checkRating = ({ stars, note }: Rating) => {
  const valid = Number.isInteger(stars) && stars >= MIN_STARS && stars <= MAX_STARS;
  if (!valid) fail(ERRORS.badStars(MIN_STARS, MAX_STARS));
  return { stars, note: cleanText(note, "Note", REVIEW_NOTE_MAX_LENGTH, false) };
};

const requireReturnedLoan = async (
  ctx: QueryCtx,
  loanId: Id<"loans">,
  party: "borrowerId" | "lenderId",
) => {
  const user = await requireUser(ctx);
  const loan = (await getLoan(ctx, loanId)) ?? fail(ERRORS.notFound);
  if (loan[party] !== user._id) fail(ERRORS.forbidden);
  return loan.status === LOAN_STATUS.returned ? loan : fail(ERRORS.notReturned);
};

export const submitLoanReview = async (ctx: MutationCtx, input: LoanReviewInput) => {
  const loan = await requireReturnedLoan(ctx, input.loanId, "borrowerId");
  if (await findLoanReview(ctx, loan._id)) fail(ERRORS.alreadyReviewed);
  const lender = checkRating(input.lender);
  const tool = checkRating(input.tool);
  const platform = checkRating(input.platform);
  await insertLoanReview(ctx, {
    loanId: loan._id,
    borrowerId: loan.borrowerId,
    lenderId: loan.lenderId,
    toolId: loan.toolId,
    lenderStars: lender.stars,
    lenderNote: lender.note,
    toolStars: tool.stars,
    toolNote: tool.note,
    platformStars: platform.stars,
    platformNote: platform.note,
  });
};

export const submitBorrowerReview = async (
  ctx: MutationCtx,
  input: Rating & { loanId: Id<"loans"> },
) => {
  const loan = await requireReturnedLoan(ctx, input.loanId, "lenderId");
  if (await findBorrowerReview(ctx, loan._id)) fail(ERRORS.alreadyReviewed);
  await insertBorrowerReview(ctx, {
    ...checkRating(input),
    loanId: loan._id,
    lenderId: loan.lenderId,
    borrowerId: loan.borrowerId,
  });
};

export const platformFeedback = async (ctx: QueryCtx, { search, paginationOpts }: PagedArgs) => {
  await requireAdmin(ctx);
  return mapPage(await pageLoanReviews(ctx, searchTerm(search), paginationOpts), (review) => ({
    _id: review._id,
    stars: review.platformStars,
    note: review.platformNote,
    createdAt: review._creationTime,
  }));
};

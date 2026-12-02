import type { MutationCtx, QueryCtx } from "../_generated/server";
import type { Doc, Id } from "../_generated/dataModel";
import type { PaginationOptions } from "convex/server";

type New<T extends "loanReviews" | "borrowerReviews"> = Omit<Doc<T>, "_id" | "_creationTime">;

export const findLoanReview = (ctx: QueryCtx, loanId: Id<"loans">) =>
  ctx.db
    .query("loanReviews")
    .withIndex("by_loan", (q) => q.eq("loanId", loanId))
    .unique();

export const findBorrowerReview = (ctx: QueryCtx, loanId: Id<"loans">) =>
  ctx.db
    .query("borrowerReviews")
    .withIndex("by_loan", (q) => q.eq("loanId", loanId))
    .unique();

export const listToolReviews = (ctx: QueryCtx, toolId: Id<"tools">) =>
  ctx.db
    .query("loanReviews")
    .withIndex("by_tool", (q) => q.eq("toolId", toolId))
    .collect();

export const listLenderReviews = (ctx: QueryCtx, lenderId: Id<"users">) =>
  ctx.db
    .query("loanReviews")
    .withIndex("by_lender", (q) => q.eq("lenderId", lenderId))
    .collect();

export const listBorrowerReviews = (ctx: QueryCtx, borrowerId: Id<"users">) =>
  ctx.db
    .query("borrowerReviews")
    .withIndex("by_borrower", (q) => q.eq("borrowerId", borrowerId))
    .collect();

export const listLoanReviews = (ctx: QueryCtx) =>
  ctx.db.query("loanReviews").order("desc").collect();

export const insertLoanReview = (ctx: MutationCtx, review: New<"loanReviews">) =>
  ctx.db.insert("loanReviews", review);

export const insertBorrowerReview = (ctx: MutationCtx, review: New<"borrowerReviews">) =>
  ctx.db.insert("borrowerReviews", review);

export const pageLoanReviews = (
  ctx: QueryCtx,
  search: string | undefined,
  opts: PaginationOptions,
) =>
  (search
    ? ctx.db
        .query("loanReviews")
        .withSearchIndex("search_platform_note", (q) => q.search("platformNote", search))
    : ctx.db.query("loanReviews").order("desc")
  ).paginate(opts);

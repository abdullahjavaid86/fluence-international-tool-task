import type { QueryCtx } from "../_generated/server";
import type { Id } from "../_generated/dataModel";
import { RATING_DECIMALS } from "../../constants/reviews";
import {
  listBorrowerReviews,
  listLenderReviews,
  listLoanReviews,
  listToolReviews,
} from "../repositories/reviews";

const summarize = (stars: number[]) => ({
  average: stars.length
    ? Number((stars.reduce((sum, value) => sum + value, 0) / stars.length).toFixed(RATING_DECIMALS))
    : null,
  count: stars.length,
});

export const toolRating = async (ctx: QueryCtx, toolId: Id<"tools">) =>
  summarize((await listToolReviews(ctx, toolId)).map((review) => review.toolStars));

export const lenderRating = async (ctx: QueryCtx, lenderId: Id<"users">) =>
  summarize((await listLenderReviews(ctx, lenderId)).map((review) => review.lenderStars));

export const borrowerRating = async (ctx: QueryCtx, borrowerId: Id<"users">) =>
  summarize((await listBorrowerReviews(ctx, borrowerId)).map((review) => review.stars));

export const platformRating = async (ctx: QueryCtx) =>
  summarize((await listLoanReviews(ctx)).map((review) => review.platformStars));

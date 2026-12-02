import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { pagedArgs } from "./lib/validators";
import { platformFeedback, submitBorrowerReview, submitLoanReview } from "./services/reviews";
import { platformRating } from "./services/ratings";

const rating = v.object({ stars: v.number(), note: v.string() });

export const reviewLoan = mutation({
  args: { loanId: v.id("loans"), lender: rating, tool: rating, platform: rating },
  handler: submitLoanReview,
});

export const reviewBorrower = mutation({
  args: { loanId: v.id("loans"), stars: v.number(), note: v.string() },
  handler: submitBorrowerReview,
});

export const platformSummary = query({ args: {}, handler: platformRating });

export const platformNotes = query({ args: pagedArgs, handler: platformFeedback });

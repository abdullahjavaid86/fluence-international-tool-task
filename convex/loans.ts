import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { pagedArgs } from "./lib/validators";
import {
  approveLoan,
  borrowerLoans,
  cancelLoan,
  declineLoan,
  everyLoan,
  lenderLoans,
  requestLoan,
  returnLoan,
} from "./services/loans";

const byId = { id: v.id("loans") };

export const request = mutation({
  args: {
    toolId: v.id("tools"),
    startDate: v.string(),
    endDate: v.string(),
    address: v.string(),
    note: v.optional(v.string()),
  },
  handler: requestLoan,
});

export const approve = mutation({
  args: { ...byId, note: v.optional(v.string()) },
  handler: (ctx, { id, note }) => approveLoan(ctx, id, note ?? ""),
});

export const decline = mutation({ args: byId, handler: (ctx, { id }) => declineLoan(ctx, id) });

export const cancel = mutation({ args: byId, handler: (ctx, { id }) => cancelLoan(ctx, id) });

export const markReturned = mutation({ args: byId, handler: (ctx, { id }) => returnLoan(ctx, id) });

export const myRequests = query({ args: pagedArgs, handler: borrowerLoans });

export const incoming = query({ args: pagedArgs, handler: lenderLoans });

export const all = query({ args: pagedArgs, handler: everyLoan });

import type { MutationCtx, QueryCtx } from "../_generated/server";
import type { Doc, Id } from "../_generated/dataModel";

type NewLoan = Omit<Doc<"loans">, "_id" | "_creationTime">;

export const getLoan = (ctx: QueryCtx, id: Id<"loans">) => ctx.db.get("loans", id);

export const listLoansForTool = (ctx: QueryCtx, toolId: Id<"tools">) =>
  ctx.db
    .query("loans")
    .withIndex("by_tool", (q) => q.eq("toolId", toolId))
    .collect();

export const listLoansByBorrower = (ctx: QueryCtx, borrowerId: Id<"users">) =>
  ctx.db
    .query("loans")
    .withIndex("by_borrower", (q) => q.eq("borrowerId", borrowerId))
    .order("desc")
    .collect();

export const listLoansByLender = (ctx: QueryCtx, lenderId: Id<"users">) =>
  ctx.db
    .query("loans")
    .withIndex("by_lender", (q) => q.eq("lenderId", lenderId))
    .order("desc")
    .collect();

export const listLoansByStatus = (ctx: QueryCtx, status: Doc<"loans">["status"]) =>
  ctx.db
    .query("loans")
    .withIndex("by_status", (q) => q.eq("status", status))
    .collect();

export const listAllLoans = (ctx: QueryCtx) => ctx.db.query("loans").order("desc").collect();

export const insertLoan = (ctx: MutationCtx, loan: NewLoan) => ctx.db.insert("loans", loan);

export const setLenderNote = (ctx: MutationCtx, id: Id<"loans">, lenderNote: string) =>
  ctx.db.patch("loans", id, { lenderNote });

export const setLoanStatus = (ctx: MutationCtx, id: Id<"loans">, status: Doc<"loans">["status"]) =>
  ctx.db.patch("loans", id, { status });

import type { MutationCtx, QueryCtx } from "../_generated/server";
import type { Doc, Id } from "../_generated/dataModel";
import type { PaginationOptions } from "convex/server";

type NewLoan = Omit<Doc<"loans">, "_id" | "_creationTime">;

export const getLoan = (ctx: QueryCtx, id: Id<"loans">) => ctx.db.get("loans", id);

export const listLoansForTool = (ctx: QueryCtx, toolId: Id<"tools">) =>
  ctx.db
    .query("loans")
    .withIndex("by_tool", (q) => q.eq("toolId", toolId))
    .collect();

export const listLoansByStatus = (ctx: QueryCtx, status: Doc<"loans">["status"]) =>
  ctx.db
    .query("loans")
    .withIndex("by_status", (q) => q.eq("status", status))
    .collect();

export const insertLoan = (ctx: MutationCtx, loan: NewLoan) => ctx.db.insert("loans", loan);

export const setLenderNote = (ctx: MutationCtx, id: Id<"loans">, lenderNote: string) =>
  ctx.db.patch("loans", id, { lenderNote });

export const setLoanStatus = (ctx: MutationCtx, id: Id<"loans">, status: Doc<"loans">["status"]) =>
  ctx.db.patch("loans", id, { status });

type LoanSide = { borrowerId?: Id<"users">; lenderId?: Id<"users"> };

export const pageLoans = (
  ctx: QueryCtx,
  side: LoanSide,
  search: string | undefined,
  opts: PaginationOptions,
) => {
  const { borrowerId, lenderId } = side;
  const loans = ctx.db.query("loans");
  if (search)
    return loans
      .withSearchIndex("search_text", (q) => {
        const text = q.search("searchText", search);
        if (borrowerId) return text.eq("borrowerId", borrowerId);
        return lenderId ? text.eq("lenderId", lenderId) : text;
      })
      .paginate(opts);
  const ordered = borrowerId
    ? loans.withIndex("by_borrower", (q) => q.eq("borrowerId", borrowerId))
    : lenderId
      ? loans.withIndex("by_lender", (q) => q.eq("lenderId", lenderId))
      : loans;
  return ordered.order("desc").paginate(opts);
};

export const listLoansWithoutSearchText = async (ctx: QueryCtx) =>
  (await ctx.db.query("loans").collect()).filter((loan) => loan.searchText === undefined);

export const setLoanSearchText = (ctx: MutationCtx, id: Id<"loans">, searchText: string) =>
  ctx.db.patch("loans", id, { searchText });

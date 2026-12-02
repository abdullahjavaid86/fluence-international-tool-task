import type { QueryCtx } from "../_generated/server";
import type { Doc, Id } from "../_generated/dataModel";
import { ERRORS } from "../../constants/errors";
import { LOAN_STATUS } from "../../constants/loans";
import { fail } from "../lib/errors";
import { today } from "../lib/dates";
import { getTool } from "../repositories/tools";
import { listLoansForTool } from "../repositories/loans";

const isLoanOut = (loan: Doc<"loans">) =>
  loan.status === LOAN_STATUS.approved && loan.startDate <= today();

export const isToolOut = async (ctx: QueryCtx, toolId: Id<"tools">) =>
  (await listLoansForTool(ctx, toolId)).some(isLoanOut);

const isFutureApproved = (loan: Doc<"loans">) =>
  loan.status === LOAN_STATUS.approved && loan.startDate > today();

export const futureApprovedBookings = async (ctx: QueryCtx, toolId: Id<"tools">) =>
  (await listLoansForTool(ctx, toolId))
    .filter(isFutureApproved)
    .map(({ startDate, endDate }) => ({ startDate, endDate }));

export const requireTool = async (ctx: QueryCtx, id: Id<"tools">) => {
  const tool = await getTool(ctx, id);
  return tool && tool.deletedAt === undefined ? tool : fail(ERRORS.notFound);
};

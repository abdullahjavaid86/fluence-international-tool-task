import type { QueryCtx } from "../_generated/server";
import type { Id } from "../_generated/dataModel";

export const listLoansForTool = (ctx: QueryCtx, toolId: Id<"tools">) =>
  ctx.db
    .query("loans")
    .withIndex("by_tool", (q) => q.eq("toolId", toolId))
    .collect();

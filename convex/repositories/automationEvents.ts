import type { MutationCtx, QueryCtx } from "../_generated/server";
import type { Doc, Id } from "../_generated/dataModel";
import type { PaginationOptions } from "convex/server";

type NewAutomationEvent = Omit<Doc<"automationEvents">, "_id" | "_creationTime">;

export const findEventByKey = (ctx: QueryCtx, eventKey: string) =>
  ctx.db
    .query("automationEvents")
    .withIndex("by_eventKey", (q) => q.eq("eventKey", eventKey))
    .unique();

// Upsert by eventKey keeps n8n retries from creating duplicates.
export const recordEvent = async (ctx: MutationCtx, event: NewAutomationEvent) => {
  const existing = await findEventByKey(ctx, event.eventKey);
  if (!existing) return await ctx.db.insert("automationEvents", event);
  await ctx.db.patch("automationEvents", existing._id, event);
  return existing._id;
};

export const listEventsForLoan = (ctx: QueryCtx, loanId: Id<"loans">) =>
  ctx.db
    .query("automationEvents")
    .withIndex("by_loan", (q) => q.eq("loanId", loanId))
    .order("desc")
    .collect();

export const pageEventsByStatus = (
  ctx: QueryCtx,
  status: Doc<"automationEvents">["status"],
  search: string | undefined,
  opts: PaginationOptions,
) =>
  (search
    ? ctx.db
        .query("automationEvents")
        .withSearchIndex("search_detail", (q) => q.search("detail", search).eq("status", status))
    : ctx.db
        .query("automationEvents")
        .withIndex("by_status", (q) => q.eq("status", status))
        .order("desc")
  ).paginate(opts);

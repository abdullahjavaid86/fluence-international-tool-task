import type { MutationCtx, QueryCtx } from "../_generated/server";
import type { Doc, Id } from "../_generated/dataModel";
import type { PaginationOptions } from "convex/server";

type ToolInput = Pick<Doc<"tools">, "name" | "category" | "condition" | "description">;

export const getTool = (ctx: QueryCtx, id: Id<"tools">) => ctx.db.get("tools", id);

export const insertTool = (ctx: MutationCtx, tool: ToolInput & { ownerId: Id<"users"> }) =>
  ctx.db.insert("tools", tool);

export const patchTool = (ctx: MutationCtx, id: Id<"tools">, fields: Partial<Doc<"tools">>) =>
  ctx.db.patch("tools", id, fields);

type ToolFilter = {
  search?: string | undefined;
  category?: string | undefined;
  ownerId?: Id<"users">;
};

// Search results come by relevance; plain lists come newest first. Removed tools are always skipped.
export const pageActiveTools = (ctx: QueryCtx, filter: ToolFilter, opts: PaginationOptions) => {
  const { search, ownerId } = filter;
  const category = filter.category as ToolInput["category"] | undefined;
  const tools = ctx.db.query("tools");
  const query = search
    ? tools.withSearchIndex("search_name", (q) => {
        const named = q.search("name", search);
        if (category) return named.eq("category", category);
        return ownerId ? named.eq("ownerId", ownerId) : named;
      })
    : category
      ? tools.withIndex("by_category", (q) => q.eq("category", category)).order("desc")
      : ownerId
        ? tools.withIndex("by_owner", (q) => q.eq("ownerId", ownerId)).order("desc")
        : tools.order("desc");
  return query.filter((q) => q.eq(q.field("deletedAt"), undefined)).paginate(opts);
};

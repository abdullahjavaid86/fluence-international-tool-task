import type { MutationCtx, QueryCtx } from "../_generated/server";
import type { Doc, Id } from "../_generated/dataModel";

type ToolInput = Pick<Doc<"tools">, "name" | "category" | "condition" | "description">;

const active = (tools: Doc<"tools">[]) => tools.filter((tool) => tool.deletedAt === undefined);

export const getTool = (ctx: QueryCtx, id: Id<"tools">) => ctx.db.get("tools", id);

export const listActiveTools = async (ctx: QueryCtx, category?: string) =>
  active(
    category
      ? await ctx.db
          .query("tools")
          .withIndex("by_category", (q) => q.eq("category", category as ToolInput["category"]))
          .collect()
      : await ctx.db.query("tools").collect(),
  );

export const listToolsByOwner = async (ctx: QueryCtx, ownerId: Id<"users">) =>
  active(
    await ctx.db
      .query("tools")
      .withIndex("by_owner", (q) => q.eq("ownerId", ownerId))
      .collect(),
  );

export const insertTool = (ctx: MutationCtx, tool: ToolInput & { ownerId: Id<"users"> }) =>
  ctx.db.insert("tools", tool);

export const patchTool = (ctx: MutationCtx, id: Id<"tools">, fields: Partial<Doc<"tools">>) =>
  ctx.db.patch("tools", id, fields);

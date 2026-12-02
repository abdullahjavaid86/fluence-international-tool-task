import type { QueryCtx, MutationCtx } from "../_generated/server";
import type { Doc, Id } from "../_generated/dataModel";

type NewUser = Omit<Doc<"users">, "_id" | "_creationTime">;

export const findUserByClerkId = (ctx: QueryCtx, clerkId: string) =>
  ctx.db
    .query("users")
    .withIndex("by_clerkId", (q) => q.eq("clerkId", clerkId))
    .unique();

export const getUser = (ctx: QueryCtx, id: Id<"users">) => ctx.db.get("users", id);

export const listUsers = (ctx: QueryCtx) => ctx.db.query("users").collect();

export const insertUser = (ctx: MutationCtx, user: NewUser) => ctx.db.insert("users", user);

export const patchUser = (ctx: MutationCtx, id: Id<"users">, fields: Partial<NewUser>) =>
  ctx.db.patch("users", id, fields);

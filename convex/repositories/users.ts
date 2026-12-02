import type { QueryCtx, MutationCtx } from "../_generated/server";
import type { Doc, Id } from "../_generated/dataModel";
import type { PaginationOptions } from "convex/server";

type NewUser = Omit<Doc<"users">, "_id" | "_creationTime">;

export const findUserByClerkId = (ctx: QueryCtx, clerkId: string) =>
  ctx.db
    .query("users")
    .withIndex("by_clerkId", (q) => q.eq("clerkId", clerkId))
    .unique();

export const getUser = (ctx: QueryCtx, id: Id<"users">) => ctx.db.get("users", id);

export const listUsersWithoutSearchText = async (ctx: QueryCtx) =>
  (await ctx.db.query("users").collect()).filter((user) => user.searchText === undefined);

export const insertUser = (ctx: MutationCtx, user: NewUser) => ctx.db.insert("users", user);

export const patchUser = (ctx: MutationCtx, id: Id<"users">, fields: Partial<NewUser>) =>
  ctx.db.patch("users", id, fields);

export const pageUsers = (ctx: QueryCtx, search: string | undefined, opts: PaginationOptions) =>
  (search
    ? ctx.db.query("users").withSearchIndex("search_text", (q) => q.search("searchText", search))
    : ctx.db.query("users").order("desc")
  ).paginate(opts);

import type { QueryCtx } from "../_generated/server";
import { ROLE } from "../../constants/roles";
import { ERRORS } from "../../constants/errors";
import { findUserByClerkId } from "../repositories/users";
import { fail } from "./errors";

export const getCurrentUser = async (ctx: QueryCtx) => {
  const identity = await ctx.auth.getUserIdentity();
  return identity ? await findUserByClerkId(ctx, identity.subject) : null;
};

export const requireUser = async (ctx: QueryCtx) =>
  (await getCurrentUser(ctx)) ?? fail(ERRORS.notSignedIn);

export const requireAdmin = async (ctx: QueryCtx) => {
  const user = await requireUser(ctx);
  return user.role === ROLE.admin ? user : fail(ERRORS.adminOnly);
};

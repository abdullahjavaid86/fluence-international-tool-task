import type { MutationCtx, QueryCtx } from "../_generated/server";
import { ROLE } from "../../constants/roles";
import { ERRORS } from "../../constants/errors";
import { findUserByClerkId, insertUser, listUsers, patchUser } from "../repositories/users";
import { getCurrentUser, requireAdmin } from "../lib/auth";
import { fail } from "../lib/errors";

type Profile = { clerkId: string; email: string; name: string };

export const syncFromIdentity = async (ctx: MutationCtx) => {
  const identity = (await ctx.auth.getUserIdentity()) ?? fail(ERRORS.notSignedIn);
  const profile = {
    clerkId: identity.subject,
    email: identity.email ?? "",
    name: identity.name ?? identity.email ?? "",
  };
  const existing = await findUserByClerkId(ctx, profile.clerkId);
  if (existing) return await patchUser(ctx, existing._id, profile);
  await insertUser(ctx, { ...profile, role: ROLE.user, isTrustedLender: false });
};

export const upsertAdmin = async (ctx: MutationCtx, profile: Profile) => {
  const existing = await findUserByClerkId(ctx, profile.clerkId);
  if (existing) return await patchUser(ctx, existing._id, { ...profile, role: ROLE.admin });
  await insertUser(ctx, { ...profile, role: ROLE.admin, isTrustedLender: false });
};

export const currentProfile = async (ctx: QueryCtx) => {
  const user = await getCurrentUser(ctx);
  return (
    user && {
      _id: user._id,
      name: user.name,
      role: user.role,
      isTrustedLender: user.isTrustedLender,
    }
  );
};

export const usersForAdmin = async (ctx: QueryCtx) => {
  await requireAdmin(ctx);
  return await listUsers(ctx);
};

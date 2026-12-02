import type { ActionCtx, MutationCtx, QueryCtx } from "../_generated/server";
import { internal } from "../_generated/api";
import { ROLE } from "../../constants/roles";
import { ERRORS } from "../../constants/errors";
import { findUserByClerkId, insertUser, patchUser } from "../repositories/users";
import { getCurrentUser } from "../lib/auth";
import { fail } from "../lib/errors";
import { fetchClerkProfile } from "../lib/clerk";

type Profile = { clerkId: string; email: string; name: string };

export const syncProfile = async (ctx: ActionCtx) => {
  const identity = (await ctx.auth.getUserIdentity()) ?? fail(ERRORS.notSignedIn);
  await ctx.runMutation(internal.users.saveProfile, await fetchClerkProfile(identity.subject));
};

export const saveProfile = async (ctx: MutationCtx, profile: Profile) => {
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

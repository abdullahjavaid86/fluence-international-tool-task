import { internalMutation, mutation, query } from "./_generated/server";
import { v } from "convex/values";
import { currentProfile, syncFromIdentity, upsertAdmin, usersForAdmin } from "./services/users";

export const syncMe = mutation({ args: {}, handler: syncFromIdentity });

export const me = query({ args: {}, handler: currentProfile });

export const listUsers = query({ args: {}, handler: usersForAdmin });

export const makeAdmin = internalMutation({
  args: { clerkId: v.string(), email: v.string(), name: v.string() },
  handler: upsertAdmin,
});

import { action, internalMutation, query } from "./_generated/server";
import { v } from "convex/values";
import { currentProfile, saveProfile as save, syncProfile, upsertAdmin } from "./services/users";

const profile = { clerkId: v.string(), email: v.string(), name: v.string() };

export const syncMe = action({ args: {}, handler: syncProfile });

export const saveProfile = internalMutation({ args: profile, handler: save });

export const me = query({ args: {}, handler: currentProfile });

export const makeAdmin = internalMutation({ args: profile, handler: upsertAdmin });

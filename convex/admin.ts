import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { pagedArgs } from "./lib/validators";
import { failureList, listingList, memberList, setTrusted } from "./services/admin";

export const members = query({ args: pagedArgs, handler: memberList });

export const listings = query({ args: pagedArgs, handler: listingList });

export const failures = query({ args: pagedArgs, handler: failureList });

export const setTrustedLender = mutation({
  args: { userId: v.id("users"), value: v.boolean() },
  handler: setTrusted,
});

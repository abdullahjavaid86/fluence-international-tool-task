import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { failureList, listingList, memberList, setTrusted } from "./services/admin";

export const members = query({ args: {}, handler: memberList });

export const listings = query({ args: {}, handler: listingList });

export const failures = query({ args: {}, handler: failureList });

export const setTrustedLender = mutation({
  args: { userId: v.id("users"), value: v.boolean() },
  handler: setTrusted,
});

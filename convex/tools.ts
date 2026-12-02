import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { toolFields } from "./lib/validators";
import {
  browseTools,
  createTool,
  myTools,
  publicTools,
  removeTool,
  updateTool,
} from "./services/tools";

export const listPublic = query({ args: {}, handler: publicTools });

export const listAll = query({
  args: { category: v.optional(v.string()) },
  handler: (ctx, { category }) => browseTools(ctx, category),
});

export const mine = query({ args: {}, handler: myTools });

export const create = mutation({ args: toolFields, handler: createTool });

export const update = mutation({ args: { id: v.id("tools"), ...toolFields }, handler: updateTool });

export const remove = mutation({
  args: { id: v.id("tools"), cancelApprovedBookings: v.optional(v.boolean()) },
  handler: (ctx, { id, cancelApprovedBookings }) =>
    removeTool(ctx, id, cancelApprovedBookings ?? false),
});

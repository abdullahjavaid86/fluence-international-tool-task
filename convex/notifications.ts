import { mutation, query } from "./_generated/server";
import { v } from "convex/values";
import {
  markAllMineRead,
  markOneRead,
  myNotifications,
  myUnreadCount,
} from "./services/notifications";

export const list = query({ args: {}, handler: myNotifications });

export const unreadCount = query({ args: {}, handler: myUnreadCount });

export const markRead = mutation({
  args: { id: v.id("notifications") },
  handler: (ctx, { id }) => markOneRead(ctx, id),
});

export const markAllRead = mutation({ args: {}, handler: markAllMineRead });

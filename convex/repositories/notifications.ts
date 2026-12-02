import type { MutationCtx, QueryCtx } from "../_generated/server";
import type { Doc, Id } from "../_generated/dataModel";
import { NOTIFICATION_LIST_LIMIT } from "../../constants/notifications";

type NewNotification = Omit<Doc<"notifications">, "_id" | "_creationTime">;

const forUser = (ctx: QueryCtx, userId: Id<"users">) =>
  ctx.db.query("notifications").withIndex("by_user", (q) => q.eq("userId", userId));

export const listNotifications = (ctx: QueryCtx, userId: Id<"users">) =>
  forUser(ctx, userId).order("desc").take(NOTIFICATION_LIST_LIMIT);

export const listUnread = (ctx: QueryCtx, userId: Id<"users">) =>
  ctx.db
    .query("notifications")
    .withIndex("by_user_read", (q) => q.eq("userId", userId).eq("read", false))
    .collect();

// Insert only once per eventKey; returns whether it was new so n8n emails only once.
export const insertNotificationOnce = async (ctx: MutationCtx, note: NewNotification) => {
  const existing = await ctx.db
    .query("notifications")
    .withIndex("by_eventKey", (q) => q.eq("eventKey", note.eventKey))
    .unique();
  if (existing) return false;
  await ctx.db.insert("notifications", note);
  return true;
};

export const getNotification = (ctx: QueryCtx, id: Id<"notifications">) =>
  ctx.db.get("notifications", id);

export const markRead = (ctx: MutationCtx, id: Id<"notifications">) =>
  ctx.db.patch("notifications", id, { read: true });

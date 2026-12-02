import type { MutationCtx, QueryCtx } from "../_generated/server";
import type { Doc, Id } from "../_generated/dataModel";
import { NOTIFICATION_LIST_LIMIT } from "../../constants/notifications";

type NewNotification = Omit<Doc<"notifications">, "_id" | "_creationTime">;

const forUser = (ctx: QueryCtx, userId: Id<"users">) =>
  ctx.db.query("notifications").withIndex("by_user", (q) => q.eq("userId", userId));

export const listNotifications = (ctx: QueryCtx, userId: Id<"users">) =>
  forUser(ctx, userId).order("desc").take(NOTIFICATION_LIST_LIMIT);

export const listUnread = async (ctx: QueryCtx, userId: Id<"users">) =>
  (await forUser(ctx, userId).collect()).filter((note) => !note.read);

// Insert only once per eventKey so retried write-backs stay idempotent.
export const insertNotificationOnce = async (ctx: MutationCtx, note: NewNotification) => {
  const existing = await ctx.db
    .query("notifications")
    .withIndex("by_eventKey", (q) => q.eq("eventKey", note.eventKey))
    .unique();
  return existing?._id ?? (await ctx.db.insert("notifications", note));
};

export const markRead = (ctx: MutationCtx, id: Id<"notifications">) =>
  ctx.db.patch("notifications", id, { read: true });

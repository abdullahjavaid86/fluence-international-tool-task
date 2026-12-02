import { mutation, query } from "./_generated/server";
import { markAllMineRead, myNotifications, myUnreadCount } from "./services/notifications";

export const list = query({ args: {}, handler: myNotifications });

export const unreadCount = query({ args: {}, handler: myUnreadCount });

export const markAllRead = mutation({ args: {}, handler: markAllMineRead });

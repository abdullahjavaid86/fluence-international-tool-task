"use client";

import { useState } from "react";
import { useMutation } from "convex/react";
import { api } from "@convex/_generated/api";
import { COPY } from "@constants/copy";
import { timeAgo } from "@/lib/time";
import { useAuthedQuery } from "@/hooks/useAuthedQuery";
import { Button } from "../atoms/Button";

export const NotificationBell = () => {
  const [open, setOpen] = useState(false);
  const unread = useAuthedQuery(api.notifications.unreadCount, {}) ?? 0;
  const notes = useAuthedQuery(api.notifications.list, {});
  const markAllRead = useMutation(api.notifications.markAllRead);

  return (
    <div className="relative">
      <button
        type="button"
        aria-label={`${COPY.notificationsTitle} (${unread})`}
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className="relative rounded-md p-2 hover:bg-ink/5"
      >
        <span aria-hidden>{COPY.bellIcon}</span>
        {unread > 0 && (
          <span className="absolute -top-0.5 -right-0.5 rounded-full bg-stop px-1.5 text-[11px] font-bold text-white">
            {unread}
          </span>
        )}
      </button>
      {open && (
        <div className="absolute right-0 z-20 mt-2 w-80 rounded-lg border border-line bg-panel p-3 shadow-lg">
          <div className="mb-2 flex items-center justify-between">
            <span className="font-display font-semibold">{COPY.notificationsTitle}</span>
            {unread > 0 && (
              <Button variant="ghost" onClick={() => void markAllRead({})}>
                {COPY.markAllRead}
              </Button>
            )}
          </div>
          {notes?.length === 0 && (
            <p className="py-4 text-sm text-ink-soft">{COPY.notificationsEmpty}</p>
          )}
          <ul className="max-h-80 divide-y divide-line overflow-y-auto">
            {notes?.map((note) => (
              <li key={note._id} className={`py-2 text-sm ${note.read ? "text-ink-soft" : ""}`}>
                <p className="font-semibold">{note.title}</p>
                <p>{note.body}</p>
                <p className="text-xs text-ink-soft">{timeAgo(note._creationTime)}</p>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};

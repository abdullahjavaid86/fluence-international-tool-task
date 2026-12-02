"use client";

import { useCallback, useRef, useState } from "react";
import Link from "next/link";
import { useMutation } from "convex/react";
import { api } from "@convex/_generated/api";
import { COPY } from "@constants/copy";
import { timeAgo } from "@/lib/time";
import { useAuthedQuery } from "@/hooks/useAuthedQuery";
import { useDismiss } from "@/hooks/useDismiss";
import { Button } from "../atoms/Button";

export const NotificationBell = () => {
  const [open, setOpen] = useState(false);
  const panel = useRef<HTMLDivElement>(null);
  const close = useCallback(() => setOpen(false), []);
  const unread = useAuthedQuery(api.notifications.unreadCount, {}) ?? 0;
  const notes = useAuthedQuery(api.notifications.list, {});
  const markAllRead = useMutation(api.notifications.markAllRead);
  const markRead = useMutation(api.notifications.markRead);
  useDismiss(panel, open, close);

  return (
    <div ref={panel} className="relative">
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
        <div className="absolute right-0 z-40 mt-2 w-[min(22rem,calc(100vw-2rem))] rounded-xl border border-line bg-panel p-3 shadow-xl">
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
          <ul className="max-h-80 overflow-y-auto">
            {notes?.map((note) => (
              <li key={note._id}>
                <Link
                  href={note.href}
                  onClick={() => {
                    if (!note.read) void markRead({ id: note._id });
                    close();
                  }}
                  className={`block rounded-md px-2 py-2 text-sm hover:bg-board ${note.read ? "text-ink-soft" : "bg-hazard/10"}`}
                >
                  <p className="font-semibold">{note.title}</p>
                  <p>{note.body}</p>
                  <p className="text-xs text-ink-soft">{timeAgo(note._creationTime)}</p>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};

"use client";

import { useState, type ReactNode } from "react";
import { COPY } from "@constants/copy";
import { AdminSidebar } from "../organisms/AdminSidebar";

// Admin gets its own chrome: dark sidebar on desktop, slide-down menu on phones, no public header.
export const AdminShell = ({ children }: { children: ReactNode }) => {
  const [menuOpen, setMenuOpen] = useState(false);
  return (
    <div className="flex min-h-full flex-1 flex-col bg-board md:flex-row">
      <aside className="hidden w-64 shrink-0 bg-ink md:block">
        <div className="sticky top-0 h-dvh">
          <AdminSidebar />
        </div>
      </aside>
      <div className="flex items-center justify-between bg-ink px-4 py-3 md:hidden">
        <span className="font-display font-extrabold text-white">{COPY.adminConsole}</span>
        <button
          type="button"
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen(!menuOpen)}
          className="rounded-md px-3 py-1.5 text-sm text-white ring-1 ring-white/20"
        >
          {COPY.menu}
        </button>
      </div>
      {menuOpen && (
        <div className="bg-ink md:hidden">
          <AdminSidebar onNavigate={() => setMenuOpen(false)} />
        </div>
      )}
      <main className="min-w-0 flex-1 px-4 py-6 sm:px-8 sm:py-8">{children}</main>
    </div>
  );
};

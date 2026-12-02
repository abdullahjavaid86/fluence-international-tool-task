"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { UserButton } from "@clerk/nextjs";
import { COPY } from "@constants/copy";
import { ADMIN_NAV, PAGES } from "@constants/nav";

const isActive = (path: string, href: string) =>
  href === PAGES.admin ? path === href : path.startsWith(href);

export const AdminSidebar = ({ onNavigate = () => {} }: { onNavigate?: () => void }) => {
  const path = usePathname();
  return (
    <nav className="flex h-full flex-col gap-1 p-4">
      <p className="mb-4 px-3 font-display text-lg font-extrabold tracking-tight text-white">
        {COPY.adminConsole}
      </p>
      {ADMIN_NAV.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          onClick={onNavigate}
          aria-current={isActive(path, item.href) ? "page" : undefined}
          className={`rounded-lg px-3 py-2 text-sm ${isActive(path, item.href) ? "bg-white/10 font-semibold text-white" : "text-white/70 hover:bg-white/5 hover:text-white"}`}
        >
          {item.label}
        </Link>
      ))}
      <div className="mt-auto flex items-center justify-between gap-2 border-t border-white/10 px-3 pt-4">
        <Link href={PAGES.tools} className="text-sm text-white/70 hover:text-white">
          {COPY.backToApp}
        </Link>
        <UserButton />
      </div>
    </nav>
  );
};

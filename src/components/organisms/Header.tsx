"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Show, SignInButton, UserButton } from "@clerk/nextjs";
import { APP_NAME } from "@constants/app";
import { COPY } from "@constants/copy";
import { ADMIN_LINK, NAV_LINKS, PAGES } from "@constants/nav";
import { ROLE } from "@constants/roles";
import { useMe } from "@/hooks/useMe";
import { Button } from "../atoms/Button";
import { NotificationBell } from "./NotificationBell";

export const Header = () => {
  const me = useMe();
  const path = usePathname();
  const links = me?.role === ROLE.admin ? [...NAV_LINKS, ADMIN_LINK] : NAV_LINKS;

  return (
    <header className="border-b border-line bg-panel">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3">
        <Link href={PAGES.home} className="font-display text-xl font-extrabold tracking-tight">
          {APP_NAME}
        </Link>
        <Show when="signed-in">
          <nav className="flex flex-1 flex-wrap gap-1 text-sm">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`rounded-md px-3 py-1.5 ${path.startsWith(link.href) ? "bg-ink text-white" : "hover:bg-ink/5"}`}
              >
                {link.label}
              </Link>
            ))}
          </nav>
          <NotificationBell />
          <UserButton />
        </Show>
        <Show when="signed-out">
          <div className="flex-1" />
          <SignInButton mode="modal">
            <Button>{COPY.signInCta}</Button>
          </SignInButton>
        </Show>
      </div>
    </header>
  );
};

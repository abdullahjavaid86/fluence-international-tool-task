"use client";

import { useCallback, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Show, SignInButton, UserButton } from "@clerk/nextjs";
import { APP_NAME } from "@constants/app";
import { COPY } from "@constants/copy";
import { ADMIN_LINK, NAV_LINKS, PAGES } from "@constants/nav";
import { ROLE } from "@constants/roles";
import { useDismiss } from "@/hooks/useDismiss";
import { useMe } from "@/hooks/useMe";
import { Button } from "../atoms/Button";
import { NotificationBell } from "./NotificationBell";

const linkClass = (active: boolean) =>
  `rounded-lg px-3 py-2 text-sm transition-colors ${active ? "bg-ink text-white" : "text-ink-soft hover:bg-ink/5 hover:text-ink"}`;

export const Header = () => {
  const me = useMe();
  const path = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const menu = useRef<HTMLDivElement>(null);
  const closeMenu = useCallback(() => setMenuOpen(false), []);
  useDismiss(menu, menuOpen, closeMenu);
  const links = me?.role === ROLE.admin ? [...NAV_LINKS, ADMIN_LINK] : NAV_LINKS;
  const navItems = links.map((link) => (
    <Link
      key={link.href}
      href={link.href}
      onClick={closeMenu}
      className={linkClass(path.startsWith(link.href))}
    >
      {link.label}
    </Link>
  ));

  return (
    <header className="sticky top-[env(safe-area-inset-top,0px)] z-30 border-b border-line bg-panel/85 backdrop-blur">
      <div ref={menu} className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-3 sm:px-6">
        <Link href={PAGES.home} className="mr-2 font-display text-xl font-extrabold tracking-tight">
          {APP_NAME}
        </Link>
        <Show when="signed-in">
          <nav className="hidden flex-1 gap-1 md:flex">{navItems}</nav>
          <div className="ml-auto flex items-center gap-1 md:ml-0">
            <NotificationBell />
            <UserButton />
            <button
              type="button"
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen(!menuOpen)}
              className="ml-1 rounded-lg px-3 py-2 text-sm ring-1 ring-line md:hidden"
            >
              {COPY.menu}
            </button>
          </div>
          {menuOpen && (
            <nav className="absolute inset-x-0 top-full flex flex-col gap-1 border-b border-line bg-panel p-3 shadow-lg md:hidden">
              {navItems}
            </nav>
          )}
        </Show>
        <Show when="signed-out">
          <div className="ml-auto">
            <SignInButton mode="modal">
              <Button>{COPY.signInCta}</Button>
            </SignInButton>
          </div>
        </Show>
      </div>
    </header>
  );
};

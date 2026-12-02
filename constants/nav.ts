export const PAGES = {
  home: "/",
  tools: "/tools",
  myListings: "/my-listings",
  myRequests: "/my-requests",
  incoming: "/incoming",
  admin: "/admin",
  adminListings: "/admin/listings",
  adminMembers: "/admin/members",
  adminAutomation: "/admin/automation",
  adminFeedback: "/admin/feedback",
  signIn: "/sign-in",
  signUp: "/sign-up",
} as const;

export const NAV_LINKS = [
  { href: PAGES.tools, label: "Browse tools" },
  { href: PAGES.myListings, label: "My listings" },
  { href: PAGES.myRequests, label: "My requests" },
  { href: PAGES.incoming, label: "Incoming requests" },
] as const;

export const ADMIN_LINK = { href: PAGES.admin, label: "Admin" } as const;

export const PROTECTED_ROUTES = ["/tools(.*)", "/my-(.*)", "/incoming(.*)", "/admin(.*)"];

export const ADMIN_NAV = [
  { href: PAGES.admin, label: "Loans" },
  { href: PAGES.adminListings, label: "Listings" },
  { href: PAGES.adminMembers, label: "Members" },
  { href: PAGES.adminAutomation, label: "Automation failures" },
  { href: PAGES.adminFeedback, label: "Platform feedback" },
] as const;

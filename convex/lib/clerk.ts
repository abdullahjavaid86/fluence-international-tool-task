import { CLERK_API_URL, CLERK_SECRET_ENV } from "../../constants/auth";
import { ERRORS } from "../../constants/errors";

type ClerkUser = {
  first_name: string | null;
  last_name: string | null;
  username: string | null;
  primary_email_address_id: string | null;
  email_addresses: { id: string; email_address: string }[];
};

// Clerk's Convex token carries no name/email, so the profile comes from Clerk's API, never the browser.
export const fetchClerkProfile = async (clerkId: string) => {
  const response = await fetch(`${CLERK_API_URL}/users/${encodeURIComponent(clerkId)}`, {
    headers: { Authorization: `Bearer ${process.env[CLERK_SECRET_ENV] ?? ""}` },
  });
  if (!response.ok) throw new Error(ERRORS.clerkLookup(response.status));
  const user = (await response.json()) as ClerkUser;
  const email =
    user.email_addresses.find((address) => address.id === user.primary_email_address_id)
      ?.email_address ?? "";
  const fullName = [user.first_name, user.last_name].filter(Boolean).join(" ");
  return { clerkId, email, name: fullName || user.username || email.split("@")[0] || "" };
};

import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { api, internal } from "./_generated/api";
import { ALL, asUser, setup } from "./test.helpers";
import { ROLE } from "../constants/roles";

type ClerkUser = { first_name: string | null; last_name: string | null; username: string | null };

const stubClerk = (user: Partial<ClerkUser> = {}, status = 200) =>
  vi.stubGlobal("fetch", async (url: string, init: RequestInit) => {
    calls.push({ url, auth: (init.headers as Record<string, string>)["Authorization"] ?? "" });
    const body = {
      first_name: "New",
      last_name: "Person",
      username: null,
      primary_email_address_id: "e1",
      email_addresses: [
        { id: "e0", email_address: "old@example.com" },
        { id: "e1", email_address: "new@example.com" },
      ],
      ...user,
    };
    return Response.json(body, { status });
  });

let calls: { url: string; auth: string }[] = [];

beforeEach(() => {
  calls = [];
  vi.stubEnv("CLERK_SECRET_KEY", "sk_test_x");
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

test("syncMe stores the name and primary email from Clerk's API", async () => {
  stubClerk();
  const t = setup();
  const as = t.withIdentity({ subject: "clerk_new" });
  await as.action(api.users.syncMe, {});
  expect(await as.query(api.users.me, {})).toMatchObject({ name: "New Person", role: ROLE.user });
  const stored = await t.run((ctx) => ctx.db.query("users").first());
  expect(stored?.email).toBe("new@example.com");
  expect(calls).toEqual([
    { url: "https://api.clerk.com/v1/users/clerk_new", auth: "Bearer sk_test_x" },
  ]);
});

test("syncMe falls back to username, then the email's local part", async () => {
  stubClerk({ first_name: null, last_name: null, username: "handy" });
  const t = setup();
  const as = t.withIdentity({ subject: "clerk_a" });
  await as.action(api.users.syncMe, {});
  expect(await as.query(api.users.me, {})).toMatchObject({ name: "handy" });
  stubClerk({ first_name: null, last_name: null, username: null });
  await as.action(api.users.syncMe, {});
  expect(await as.query(api.users.me, {})).toMatchObject({ name: "new" });
});

test("syncMe does not overwrite admin role", async () => {
  stubClerk();
  const t = setup();
  const admin = await asUser(t, "Ada", ROLE.admin);
  await admin.as.action(api.users.syncMe, {});
  expect(await admin.as.query(api.users.me, {})).toMatchObject({ role: ROLE.admin });
});

test("syncMe fails loudly when Clerk rejects the lookup", async () => {
  stubClerk({}, 401);
  const as = setup().withIdentity({ subject: "clerk_x" });
  await expect(as.action(api.users.syncMe, {})).rejects.toThrow("Clerk");
});

test("syncMe requires sign-in", async () => {
  await expect(setup().action(api.users.syncMe, {})).rejects.toThrow("sign in");
});

test("me returns null when signed out", async () => {
  expect(await setup().query(api.users.me, {})).toBeNull();
});

test("members rejects non-admin", async () => {
  const t = setup();
  const user = await asUser(t);
  await expect(user.as.query(api.admin.members, ALL)).rejects.toThrow("Only admins");
});

test("makeAdmin promotes existing user", async () => {
  const t = setup();
  const user = await asUser(t, "Uma");
  await t.mutation(internal.users.makeAdmin, {
    clerkId: "clerk_Uma",
    email: "u@x.com",
    name: "Uma",
  });
  expect(await user.as.query(api.users.me, {})).toMatchObject({ role: ROLE.admin });
});

test("makeAdmin creates admin before first login", async () => {
  const t = setup();
  await t.mutation(internal.users.makeAdmin, {
    clerkId: "clerk_Fresh",
    email: "f@x.com",
    name: "Fresh",
  });
  const as = t.withIdentity({ subject: "clerk_Fresh" });
  expect(await as.query(api.users.me, {})).toMatchObject({ role: ROLE.admin, name: "Fresh" });
});

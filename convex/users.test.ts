import { expect, test } from "vitest";
import { api, internal } from "./_generated/api";
import { asUser, setup } from "./test.helpers";
import { ROLE } from "../constants/roles";

test("syncMe creates user with role user", async () => {
  const t = setup();
  const as = t.withIdentity({ subject: "clerk_new", email: "new@example.com", name: "New Person" });
  await as.mutation(api.users.syncMe, {});
  expect(await as.query(api.users.me, {})).toMatchObject({ name: "New Person", role: ROLE.user });
});

test("syncMe does not overwrite admin role", async () => {
  const t = setup();
  const admin = await asUser(t, "Ada", ROLE.admin);
  await admin.as.mutation(api.users.syncMe, {});
  expect(await admin.as.query(api.users.me, {})).toMatchObject({ role: ROLE.admin });
});

test("me returns null when signed out", async () => {
  expect(await setup().query(api.users.me, {})).toBeNull();
});

test("listUsers rejects non-admin", async () => {
  const t = setup();
  const user = await asUser(t);
  await expect(user.as.query(api.users.listUsers, {})).rejects.toThrow("Only admins");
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

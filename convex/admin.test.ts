import { expect, test } from "vitest";
import { api, internal } from "./_generated/api";
import { ALL, asUser, setup } from "./test.helpers";
import { ROLE } from "../constants/roles";
import { AUTOMATION_KIND, AUTOMATION_STATUS } from "../constants/automation";

const drill = {
  name: "Drill",
  category: "Power tools",
  condition: "Good",
  description: "",
} as const;

test("non-admin cannot set trusted lender", async () => {
  const t = setup();
  const sam = await asUser(t);
  await expect(
    sam.as.mutation(api.admin.setTrustedLender, { userId: sam.id, value: true }),
  ).rejects.toThrow("Only admins");
});

test("admin marks a lender as trusted and it shows on listings", async () => {
  const t = setup();
  const sam = await asUser(t);
  const admin = await asUser(t, "Ada", ROLE.admin);
  await sam.as.mutation(api.tools.create, drill);
  await admin.as.mutation(api.admin.setTrustedLender, { userId: sam.id, value: true });
  const [tool] = (await admin.as.query(api.tools.listAll, ALL)).page;
  expect(tool?.isTrustedLender).toBe(true);
});

test("admin lists members without auth ids", async () => {
  const t = setup();
  await asUser(t);
  const admin = await asUser(t, "Ada", ROLE.admin);
  const members = (await admin.as.query(api.admin.members, ALL)).page;
  expect(members).toHaveLength(2);
  expect(Object.keys(members[0] ?? {}).toSorted()).toEqual([
    "_id",
    "email",
    "isTrustedLender",
    "name",
    "role",
  ]);
});

test("admin lists all listings with owner names", async () => {
  const t = setup();
  const sam = await asUser(t);
  const admin = await asUser(t, "Ada", ROLE.admin);
  await sam.as.mutation(api.tools.create, drill);
  expect((await admin.as.query(api.admin.listings, ALL)).page).toMatchObject([
    { name: "Drill", ownerName: "Sam" },
  ]);
  await expect(sam.as.query(api.admin.listings, ALL)).rejects.toThrow("Only admins");
});

test("admin sees automation failures", async () => {
  const t = setup();
  const admin = await asUser(t, "Ada", ROLE.admin);
  await t.mutation(internal.automation.record, {
    kind: AUTOMATION_KIND.workflowFailed,
    status: AUTOMATION_STATUS.failed,
    detail: "Overdue reminders: SMTP down",
    eventKey: "workflow:1",
  });
  expect((await admin.as.query(api.admin.failures, ALL)).page).toMatchObject([
    { detail: "Overdue reminders: SMTP down" },
  ]);
});

import { expect, test } from "vitest";
import { api } from "./_generated/api";
import { ALL, asUser, setup } from "./test.helpers";
import { ROLE } from "../constants/roles";
import { TOOL_STATUS } from "../constants/loans";

const drill = {
  name: "Drill",
  category: "Power tools",
  condition: "Good",
  description: "18V",
} as const;

test("user can create and list own tool", async () => {
  const t = setup();
  const sam = await asUser(t);
  await sam.as.mutation(api.tools.create, drill);
  const mine = (await sam.as.query(api.tools.mine, ALL)).page;
  expect(mine).toHaveLength(1);
  expect(mine[0]).toMatchObject({ name: "Drill", status: TOOL_STATUS.available });
});

test("user cannot update another user's tool", async () => {
  const t = setup();
  const sam = await asUser(t);
  const eve = await asUser(t, "Eve");
  const id = await sam.as.mutation(api.tools.create, drill);
  await expect(eve.as.mutation(api.tools.update, { id, ...drill, name: "Mine" })).rejects.toThrow(
    "isn't yours",
  );
});

test("user cannot remove another user's tool", async () => {
  const t = setup();
  const sam = await asUser(t);
  const eve = await asUser(t, "Eve");
  const id = await sam.as.mutation(api.tools.create, drill);
  await expect(eve.as.mutation(api.tools.remove, { id })).rejects.toThrow("isn't yours");
});

test("admin can remove any tool", async () => {
  const t = setup();
  const sam = await asUser(t);
  const admin = await asUser(t, "Ada", ROLE.admin);
  const id = await sam.as.mutation(api.tools.create, drill);
  await admin.as.mutation(api.tools.remove, { id });
  expect((await t.query(api.tools.listPublic, ALL)).page).toHaveLength(0);
});

test("listPublic exposes only name, category and ratings", async () => {
  const t = setup();
  const sam = await asUser(t);
  await sam.as.mutation(api.tools.create, drill);
  const [tool] = (await t.query(api.tools.listPublic, ALL)).page;
  expect(Object.keys(tool ?? {}).toSorted()).toEqual([
    "_id",
    "category",
    "lenderRating",
    "name",
    "toolRating",
  ]);
});

test("listAll filters by category", async () => {
  const t = setup();
  const sam = await asUser(t);
  await sam.as.mutation(api.tools.create, drill);
  await sam.as.mutation(api.tools.create, { ...drill, name: "Rake", category: "Garden" });
  const garden = (await sam.as.query(api.tools.listAll, { ...ALL, category: "Garden" })).page;
  expect(garden.map((tool) => tool.name)).toEqual(["Rake"]);
});

test("listAll requires sign-in", async () => {
  await expect(setup().query(api.tools.listAll, ALL)).rejects.toThrow("sign in");
});

test("create rejects unknown category", async () => {
  const t = setup();
  const sam = await asUser(t);
  await expect(
    sam.as.mutation(api.tools.create, { ...drill, category: "Rockets" as "Garden" }),
  ).rejects.toThrow(/Validator error/);
});

test("create rejects too-long name", async () => {
  const t = setup();
  const sam = await asUser(t);
  await expect(
    sam.as.mutation(api.tools.create, { ...drill, name: "x".repeat(200) }),
  ).rejects.toThrow("too long");
});

test("listAll and mine hide owner ids and deletion fields", async () => {
  const t = setup();
  const sam = await asUser(t);
  await sam.as.mutation(api.tools.create, drill);
  const [browsed] = (await sam.as.query(api.tools.listAll, ALL)).page;
  const [mine] = (await sam.as.query(api.tools.mine, ALL)).page;
  for (const tool of [browsed, mine]) {
    expect(tool).not.toHaveProperty("ownerId");
    expect(tool).not.toHaveProperty("deletedAt");
  }
});

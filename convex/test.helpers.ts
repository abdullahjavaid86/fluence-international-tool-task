import { convexTest } from "convex-test";
import schema from "./schema";
import type { Id } from "./_generated/dataModel";
import { ROLE } from "../constants/roles";

const modules = import.meta.glob("./**/*.*s");

export const setup = () => convexTest(schema, modules);

type T = ReturnType<typeof setup>;

export const asUser = async (t: T, name = "Sam", role: "admin" | "user" = ROLE.user) => {
  const clerkId = `clerk_${name}`;
  const id: Id<"users"> = await t.run((ctx) =>
    ctx.db.insert("users", {
      clerkId,
      email: `${name.toLowerCase()}@example.com`,
      name,
      role,
      isTrustedLender: false,
      searchText: `${name} ${name.toLowerCase()}@example.com`,
    }),
  );
  return { id, as: t.withIdentity({ subject: clerkId, email: `${name}@example.com`, name }) };
};

// Big enough to return everything in a test world.
export const ALL = { paginationOpts: { numItems: 100, cursor: null } };

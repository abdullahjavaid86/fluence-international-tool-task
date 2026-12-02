import { execFileSync } from "node:child_process";
import { createClerkClient } from "@clerk/backend";
import { ADMIN_SCRIPT_MESSAGES as MSG, UPDATE_PASSWORD_FLAG } from "../constants/admin.ts";

const exit = (message: string): never => {
  console.error(message);
  process.exit(1);
};

process.loadEnvFile();

const args = process.argv.slice(2);
const [emailArg, passwordArg] = args.filter((arg) => !arg.startsWith("--"));
const email = emailArg || exit(MSG.usage);
const password = passwordArg || exit(MSG.usage);
const secretKey = process.env["CLERK_SECRET_KEY"] || exit(MSG.missingKey);
const updatePassword = args.includes(UPDATE_PASSWORD_FLAG);

const clerk = createClerkClient({ secretKey });
const { data } = await clerk.users.getUserList({ emailAddress: [email] });
const existing = data[0];
const user = existing ?? (await clerk.users.createUser({ emailAddress: [email], password }));

if (!existing) console.info(MSG.created);
else if (updatePassword) await clerk.users.updateUser(existing.id, { password });
if (existing) console.info(updatePassword ? MSG.passwordUpdated : MSG.passwordKept);

const name = [user.firstName, user.lastName].filter(Boolean).join(" ") || email;
const profile = JSON.stringify({ clerkId: user.id, email, name });
execFileSync("pnpm", ["exec", "convex", "run", "users:makeAdmin", profile], { stdio: "inherit" });
console.info(MSG.done(email));

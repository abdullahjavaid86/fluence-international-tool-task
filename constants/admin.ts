export const UPDATE_PASSWORD_FLAG = "--update-password";
export const ADMIN_SCRIPT_MESSAGES = {
  usage: `Usage: pnpm create-admin <email> <password> [${UPDATE_PASSWORD_FLAG}]`,
  missingKey: "CLERK_SECRET_KEY is missing in .env",
  created: "Created Clerk user.",
  passwordUpdated: "Existing user found; password updated.",
  passwordKept: `Existing user found; password unchanged (pass ${UPDATE_PASSWORD_FLAG} to change it).`,
  done: (email: string) => `${email} is now an admin.`,
} as const;

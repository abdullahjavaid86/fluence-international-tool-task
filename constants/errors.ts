export const ERRORS = {
  notSignedIn: "Please sign in first.",
  adminOnly: "Only admins can do that.",
  notFound: "We couldn't find that.",
  forbidden: "You can't change something that isn't yours.",
  tooLong: (field: string, max: number) => `${field} is too long (max ${max} characters).`,
  required: (field: string) => `${field} is required.`,
} as const;

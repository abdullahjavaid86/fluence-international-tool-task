import { ConvexError } from "convex/values";

export const fail = (message: string): never => {
  throw new ConvexError(message);
};

import { ConvexError } from "convex/values";
import { GENERIC_ERROR } from "@constants/copy";

export const errorMessage = (error: unknown) =>
  error instanceof ConvexError && typeof error.data === "string" ? error.data : GENERIC_ERROR;

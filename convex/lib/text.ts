import { ERRORS } from "../../constants/errors";
import { fail } from "./errors";

export const cleanText = (value: string, field: string, max: number, required = true) => {
  const text = value.trim();
  if (required && !text) fail(ERRORS.required(field));
  return text.length > max ? fail(ERRORS.tooLong(field, max)) : text;
};

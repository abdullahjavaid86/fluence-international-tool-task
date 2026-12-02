import { expect, test } from "vitest";
import { firstName } from "./automation";

test("first name never exposes an email address", () => {
  expect(firstName("Bo Jones")).toBe("Bo");
  expect(firstName("lia@example.com")).toBe("lia");
});

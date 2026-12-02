import { expect, test } from "vitest";
import { timeAgo } from "./time";

const now = Date.UTC(2026, 0, 10);

test("formats days ago", () => {
  expect(timeAgo(now - 2 * 86_400_000, now)).toBe("2 days ago");
});

test("formats hours and recent moments", () => {
  expect(timeAgo(now - 3 * 3_600_000, now)).toBe("3 hours ago");
  expect(timeAgo(now - 5_000, now)).toBe("just now");
});

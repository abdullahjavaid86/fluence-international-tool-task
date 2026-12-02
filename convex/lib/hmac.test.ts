import { expect, test } from "vitest";
import { sign, verify } from "./hmac";

const now = 1_700_000_000;
const ts = String(now);

test("sign/verify roundtrip", async () => {
  const signature = await sign("secret", ts, '{"a":1}');
  expect(signature).toMatch(/^[0-9a-f]{64}$/);
  expect(await verify("secret", ts, '{"a":1}', signature, now)).toBe(true);
});

test("rejects tampered body", async () => {
  const signature = await sign("secret", ts, '{"a":1}');
  expect(await verify("secret", ts, '{"a":2}', signature, now)).toBe(false);
});

test("rejects wrong secret", async () => {
  const signature = await sign("other", ts, "{}");
  expect(await verify("secret", ts, "{}", signature, now)).toBe(false);
});

test("rejects stale timestamp", async () => {
  const signature = await sign("secret", ts, "{}");
  expect(await verify("secret", ts, "{}", signature, now + 301)).toBe(false);
  expect(await verify("secret", ts, "{}", signature, now + 300)).toBe(true);
});

test("rejects missing or malformed values", async () => {
  expect(await verify("secret", "abc", "{}", "", now)).toBe(false);
  expect(await verify("", ts, "{}", await sign("x", ts, "{}"), now)).toBe(false);
});

import { MAX_SKEW_SECONDS } from "../../constants/automation";

const encoder = new TextEncoder();

const toHex = (buffer: ArrayBuffer) =>
  Array.from(new Uint8Array(buffer), (byte) => byte.toString(16).padStart(2, "0")).join("");

// Constant-time compare so signature checks don't leak timing.
const safeEqual = (a: string, b: string) =>
  a.length === b.length &&
  [...a].reduce((diff, char, i) => diff | (char.charCodeAt(0) ^ b.charCodeAt(i)), 0) === 0;

export const sign = async (secret: string, timestamp: string, body: string) => {
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  return toHex(await crypto.subtle.sign("HMAC", key, encoder.encode(`${timestamp}.${body}`)));
};

export const verify = async (
  secret: string,
  timestamp: string,
  body: string,
  signature: string,
  nowSeconds: number,
) =>
  secret.length > 0 &&
  Math.abs(nowSeconds - Number(timestamp)) <= MAX_SKEW_SECONDS &&
  safeEqual(await sign(secret, timestamp, body), signature);

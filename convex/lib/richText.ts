import { RICH_TEXT_TAGS } from "../../constants/app";

const ESCAPES: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
};
const TAGS = RICH_TEXT_TAGS.join("|");
const ESCAPED_TAG = new RegExp(`&lt;(/?)(${TAGS})&gt;`, "gi");
const RAW_TAG = new RegExp(`</?(${TAGS})>`, "gi");

// Escape everything, then restore only bare allowlisted tags, so no attribute or script can survive.
export const toSafeHtml = (text: string) =>
  text.replace(/[&<>"']/g, (char) => ESCAPES[char] ?? char).replace(ESCAPED_TAG, "<$1$2>");

export const toPlainText = (text: string) => text.replace(RAW_TAG, "");

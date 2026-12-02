import { expect, test } from "vitest";
import { toPlainText, toSafeHtml } from "./richText";

test("keeps allowed formatting tags", () => {
  expect(toSafeHtml("Cordless <b>Drill</b> <em>18V</em>")).toBe(
    "Cordless <b>Drill</b> <em>18V</em>",
  );
});

test("escapes scripts, attributes and unknown tags", () => {
  expect(toSafeHtml("<script>alert(1)</script>")).toBe("&lt;script&gt;alert(1)&lt;/script&gt;");
  expect(toSafeHtml('<b onclick="x()">Hi</b>')).toBe("&lt;b onclick=&quot;x()&quot;&gt;Hi</b>");
  expect(toSafeHtml("<img src=x onerror=alert(1)>")).toBe("&lt;img src=x onerror=alert(1)&gt;");
  expect(toSafeHtml("Pipe wrench <10mm> & 'co'")).toBe(
    "Pipe wrench &lt;10mm&gt; &amp; &#39;co&#39;",
  );
});

test("plain text drops only allowed tags", () => {
  expect(toPlainText("Cordless <b>Drill</b> <10mm>")).toBe("Cordless Drill <10mm>");
});

import { toSafeHtml } from "@convex/lib/richText";

// toSafeHtml escapes everything except bare <b>/<strong>/<i>/<em>/<u>, so injecting it is safe.
export const RichText = ({ text }: { text: string }) => (
  // oxlint-disable-next-line react/no-danger -- input is reduced to an attribute-free tag allowlist above
  <span dangerouslySetInnerHTML={{ __html: toSafeHtml(text) }} />
);

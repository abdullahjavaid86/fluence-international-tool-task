import { COPY } from "@constants/copy";
import { Badge } from "../atoms/Badge";

export const TrustedBadge = ({ trusted }: { trusted: boolean }) =>
  trusted ? <Badge tone="hazard">★ {COPY.trustedLender}</Badge> : null;

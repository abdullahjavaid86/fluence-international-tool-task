import { STATUS_COPY } from "@constants/copy";
import { LOAN_STATUS } from "@constants/loans";
import { Badge, type Tone } from "../atoms/Badge";

const TONE: Record<string, Tone> = {
  [LOAN_STATUS.pending]: "hazard",
  [LOAN_STATUS.approved]: "go",
  [LOAN_STATUS.declined]: "stop",
};

export const StatusBadge = ({ status }: { status: string }) => (
  <Badge tone={TONE[status] ?? "neutral"}>{STATUS_COPY[status] ?? status}</Badge>
);

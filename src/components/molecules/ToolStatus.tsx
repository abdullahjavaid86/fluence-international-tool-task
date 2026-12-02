import { COPY } from "@constants/copy";
import { TOOL_STATUS } from "@constants/loans";
import { Badge } from "../atoms/Badge";

export const ToolStatus = ({ status }: { status: string }) =>
  status === TOOL_STATUS.available ? (
    <Badge tone="go">{COPY.available}</Badge>
  ) : (
    <Badge tone="stop">{COPY.onLoan}</Badge>
  );

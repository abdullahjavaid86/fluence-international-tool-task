"use client";

import { useState } from "react";
import type { FunctionReturnType } from "convex/server";
import type { api } from "@convex/_generated/api";
import { COPY } from "@constants/copy";
import { Badge } from "../atoms/Badge";
import { Button } from "../atoms/Button";
import { RatingSummary } from "../molecules/RatingSummary";
import { ToolStatus } from "../molecules/ToolStatus";
import { ToolTag } from "../molecules/ToolTag";
import { TrustedBadge } from "../molecules/TrustedBadge";
import { RequestLoanForm } from "./RequestLoanForm";
import { Modal } from "../molecules/Modal";
import { RichText } from "../atoms/RichText";

type Tool = FunctionReturnType<typeof api.tools.listAll>["page"][number];

export const BrowseToolCard = ({ tool }: { tool: Tool }) => {
  const [requesting, setRequesting] = useState(false);
  return (
    <ToolTag name={tool.name} category={tool.category}>
      <div className="flex flex-wrap gap-1.5">
        <ToolStatus status={tool.status} />
        <Badge>{tool.condition}</Badge>
        {tool.isMine && <Badge>{COPY.yours}</Badge>}
      </div>
      {tool.description && <p className="text-sm">{tool.description}</p>}
      <div className="flex flex-wrap items-center gap-2 text-sm">
        {COPY.lentBy(tool.ownerName)} <TrustedBadge trusted={tool.isTrustedLender} />
      </div>
      <div className="flex flex-col gap-1">
        <RatingSummary label={COPY.toolRatingLabel} rating={tool.toolRating} />
        <RatingSummary label={COPY.lenderRatingLabel} rating={tool.lenderRating} />
      </div>
      {!tool.isMine && <Button onClick={() => setRequesting(true)}>{COPY.requestCta}</Button>}
      <Modal
        open={requesting}
        title={<RichText text={COPY.requestTitle(tool.name)} />}
        onClose={() => setRequesting(false)}
      >
        {requesting && <RequestLoanForm toolId={tool._id} onDone={() => setRequesting(false)} />}
      </Modal>
    </ToolTag>
  );
};

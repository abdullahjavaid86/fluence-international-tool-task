"use client";

import { useMutation } from "convex/react";
import { api } from "@convex/_generated/api";
import type { Id } from "@convex/_generated/dataModel";
import { COPY } from "@constants/copy";
import { ConfirmButton } from "../molecules/ConfirmButton";

type Props = { toolId: Id<"tools">; approvedBookings: { startDate: string; endDate: string }[] };

// The dialog lists every future approved booking, so confirming is an informed choice to cancel them.
export const RemoveToolButton = ({ toolId, approvedBookings }: Props) => {
  const remove = useMutation(api.tools.remove);
  const ranges = approvedBookings.map(({ startDate, endDate }) =>
    COPY.dateRange(startDate, endDate),
  );
  const question = ranges.length
    ? `${COPY.confirmRemove} ${COPY.confirmRemoveBooked(ranges.join(", "))}`
    : COPY.confirmRemove;

  return (
    <ConfirmButton
      label={COPY.deleteTool}
      title={COPY.confirmRemoveTitle}
      question={question}
      confirmLabel={COPY.confirmRemoveYes}
      onConfirm={() => remove({ id: toolId, cancelApprovedBookings: ranges.length > 0 })}
    />
  );
};

"use client";

import { useMutation } from "convex/react";
import { api } from "@convex/_generated/api";
import { COPY } from "@constants/copy";
import { useAuthedQuery } from "@/hooks/useAuthedQuery";
import { timeAgo } from "@/lib/time";
import { Button } from "../atoms/Button";
import { Stars } from "../atoms/Stars";
import { TrustedBadge } from "../molecules/TrustedBadge";
import { AdminTable } from "./AdminTable";
import { LoanList } from "./LoanList";
import { RichText } from "../atoms/RichText";

const ROW = "flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-sm";

export const AdminLoans = () => (
  <LoanList loans={useAuthedQuery(api.loans.all, {})} side="admin" empty={COPY.myRequestsEmpty} />
);

export const AdminListings = () => {
  const remove = useMutation(api.tools.remove);
  return (
    <AdminTable
      rows={useAuthedQuery(api.admin.listings, {})}
      empty={COPY.publicListEmpty}
      render={(tool) => (
        <li key={tool._id} className={ROW}>
          <span>
            <strong>
              <RichText text={tool.name} />
            </strong>{" "}
            <span className="text-ink-soft">
              {tool.category}, {COPY.lentBy(tool.ownerName).toLowerCase()}
            </span>
          </span>
          <Button variant="danger" onClick={() => void remove({ id: tool._id })}>
            {COPY.deleteTool}
          </Button>
        </li>
      )}
    />
  );
};

export const AdminMembers = () => {
  const setTrusted = useMutation(api.admin.setTrustedLender);
  return (
    <AdminTable
      rows={useAuthedQuery(api.admin.members, {})}
      empty={COPY.loading}
      render={(member) => (
        <li key={member._id} className={ROW}>
          <span className="flex flex-wrap items-center gap-2">
            <strong>{member.name}</strong> {member.email} ({member.role})
            <TrustedBadge trusted={member.isTrustedLender} />
          </span>
          <Button
            variant="ghost"
            onClick={() => void setTrusted({ userId: member._id, value: !member.isTrustedLender })}
          >
            {member.isTrustedLender ? COPY.removeTrusted : COPY.makeTrusted}
          </Button>
        </li>
      )}
    />
  );
};

export const AdminFailures = () => (
  <AdminTable
    rows={useAuthedQuery(api.admin.failures, {})}
    empty={COPY.noFailures}
    render={(failure) => (
      <li key={failure._id} className={ROW}>
        <span className="text-stop">{failure.detail}</span>
        <span className="text-ink-soft">{timeAgo(failure.at)}</span>
      </li>
    )}
  />
);

export const AdminFeedback = () => (
  <AdminTable
    rows={useAuthedQuery(api.reviews.platformNotes, {})}
    empty={COPY.noFeedback}
    render={(feedback) => (
      <li key={feedback._id} className={ROW}>
        <span className="flex items-center gap-3">
          <Stars value={feedback.stars} /> {feedback.note}
        </span>
        <span className="text-ink-soft">{timeAgo(feedback.createdAt)}</span>
      </li>
    )}
  />
);

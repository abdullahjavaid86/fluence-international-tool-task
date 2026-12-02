"use client";

import { useMutation } from "convex/react";
import type { FunctionReturnType } from "convex/server";
import { api } from "@convex/_generated/api";
import { COPY } from "@constants/copy";
import { ROLE } from "@constants/roles";
import { usePagedTable } from "@/hooks/usePagedTable";
import { Badge } from "../../atoms/Badge";
import { Button } from "../../atoms/Button";
import { TrustedBadge } from "../../molecules/TrustedBadge";
import { DataTable, type Column } from "../DataTable";

type Member = FunctionReturnType<typeof api.admin.members>["page"][number];

const TrustToggle = ({ member }: { member: Member }) => {
  const setTrusted = useMutation(api.admin.setTrustedLender);
  return (
    <Button
      variant="ghost"
      onClick={() => void setTrusted({ userId: member._id, value: !member.isTrustedLender })}
    >
      {member.isTrustedLender ? COPY.removeTrusted : COPY.makeTrusted}
    </Button>
  );
};

const COLUMNS: Column<Member>[] = [
  { header: "Name", cell: (member) => member.name, className: "font-medium" },
  { header: "Email", cell: (member) => member.email },
  {
    header: "Role",
    cell: (member) => (
      <Badge tone={member.role === ROLE.admin ? "hazard" : "neutral"}>{member.role}</Badge>
    ),
  },
  { header: "Trusted", cell: (member) => <TrustedBadge trusted={member.isTrustedLender} /> },
  { header: "Actions", cell: (member) => <TrustToggle member={member} />, className: "text-right" },
];

export const MembersTable = ({ search }: { search: string }) => {
  const { rows, ...paging } = usePagedTable(api.admin.members, { search });
  return <DataTable columns={COLUMNS} rows={rows} empty={COPY.noResults(search)} paging={paging} />;
};

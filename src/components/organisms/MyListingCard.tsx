"use client";

import { useState } from "react";
import { useMutation } from "convex/react";
import type { FunctionReturnType } from "convex/server";
import { api } from "@convex/_generated/api";
import { COPY } from "@constants/copy";
import { Badge } from "../atoms/Badge";
import { Button } from "../atoms/Button";
import { ToolStatus } from "../molecules/ToolStatus";
import { ToolTag } from "../molecules/ToolTag";
import { ToolForm } from "./ToolForm";
import { Modal } from "../molecules/Modal";
import { RemoveToolButton } from "./RemoveToolButton";

type Tool = FunctionReturnType<typeof api.tools.mine>["page"][number];

export const MyListingCard = ({ tool }: { tool: Tool }) => {
  const [editing, setEditing] = useState(false);
  const update = useMutation(api.tools.update);
  const { name, category, condition, description } = tool;

  return (
    <ToolTag name={name} category={category}>
      <Modal open={editing} title={COPY.editTool} onClose={() => setEditing(false)}>
        {editing && (
          <ToolForm
            initial={{ name, category, condition, description }}
            onSave={(values) => update({ id: tool._id, ...values })}
            onDone={() => setEditing(false)}
          />
        )}
      </Modal>
      <div className="flex flex-wrap gap-1.5">
        <ToolStatus status={tool.status} />
        <Badge>{condition}</Badge>
      </div>
      {description && <p className="text-sm">{description}</p>}
      <div className="flex flex-wrap gap-2">
        <Button variant="ghost" onClick={() => setEditing(true)}>
          {COPY.editTool}
        </Button>
        <RemoveToolButton toolId={tool._id} approvedBookings={tool.approvedBookings} />
      </div>
    </ToolTag>
  );
};

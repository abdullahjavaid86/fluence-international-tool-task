"use client";

import { useState } from "react";
import { useMutation } from "convex/react";
import type { FunctionReturnType } from "convex/server";
import { api } from "@convex/_generated/api";
import { COPY } from "@constants/copy";
import { useAction } from "@/hooks/useAction";
import { Badge } from "../atoms/Badge";
import { Button } from "../atoms/Button";
import { ConfirmButton } from "../molecules/ConfirmButton";
import { ErrorText } from "../molecules/ErrorText";
import { ToolStatus } from "../molecules/ToolStatus";
import { ToolTag } from "../molecules/ToolTag";
import { ToolForm } from "./ToolForm";

type Tool = FunctionReturnType<typeof api.tools.mine>[number];

export const MyListingCard = ({ tool }: { tool: Tool }) => {
  const [editing, setEditing] = useState(false);
  const update = useMutation(api.tools.update);
  const remove = useMutation(api.tools.remove);
  const { run, error } = useAction();
  const { name, category, condition, description } = tool;

  if (editing)
    return (
      <div className="sm:col-span-2">
        <ToolForm
          initial={{ name, category, condition, description }}
          onSave={(values) => update({ id: tool._id, ...values })}
          onDone={() => setEditing(false)}
        />
      </div>
    );
  return (
    <ToolTag name={name} category={category}>
      <div className="flex flex-wrap gap-1.5">
        <ToolStatus status={tool.status} />
        <Badge>{condition}</Badge>
      </div>
      {description && <p className="text-sm">{description}</p>}
      <div className="flex flex-wrap gap-2">
        <Button variant="ghost" onClick={() => setEditing(true)}>
          {COPY.editTool}
        </Button>
        <ConfirmButton
          label={COPY.deleteTool}
          question={COPY.confirmDelete}
          confirmLabel={COPY.confirmYes}
          onConfirm={() => void run(() => remove({ id: tool._id }))}
        />
      </div>
      <ErrorText message={error} />
    </ToolTag>
  );
};

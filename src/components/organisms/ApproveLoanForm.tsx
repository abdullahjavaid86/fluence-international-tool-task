"use client";

import { useState, type FormEvent } from "react";
import { useMutation } from "convex/react";
import { api } from "@convex/_generated/api";
import type { Id } from "@convex/_generated/dataModel";
import { TEXT_LIMITS } from "@constants/app";
import { COPY } from "@constants/copy";
import { useAction } from "@/hooks/useAction";
import { Button } from "../atoms/Button";
import { Textarea } from "../atoms/Textarea";
import { ErrorText } from "../molecules/ErrorText";
import { FormField } from "../molecules/FormField";

type Props = { loanId: Id<"loans">; onDone: () => void };

export const ApproveLoanForm = ({ loanId, onDone }: Props) => {
  const [note, setNote] = useState("");
  const approve = useMutation(api.loans.approve);
  const { run, error, pending } = useAction();

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (await run(() => approve({ id: loanId, note }))) onDone();
  };

  return (
    <form onSubmit={submit} className="flex flex-col gap-4">
      <FormField label={COPY.fieldLenderNote}>
        <Textarea
          maxLength={TEXT_LIMITS.loanNote}
          value={note}
          onChange={(event) => setNote(event.target.value)}
        />
      </FormField>
      <ErrorText message={error} />
      <Button type="submit" disabled={pending}>
        {COPY.approveConfirm}
      </Button>
    </form>
  );
};

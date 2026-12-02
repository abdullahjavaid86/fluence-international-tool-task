"use client";

import { useState, type FormEvent } from "react";
import { useMutation } from "convex/react";
import { api } from "@convex/_generated/api";
import type { Id } from "@convex/_generated/dataModel";
import { TEXT_LIMITS } from "@constants/app";
import { COPY } from "@constants/copy";
import { today } from "@convex/lib/dates";
import { useAction } from "@/hooks/useAction";
import { Button } from "../atoms/Button";
import { Input } from "../atoms/Input";
import { Textarea } from "../atoms/Textarea";
import { ErrorText } from "../molecules/ErrorText";
import { FormField } from "../molecules/FormField";

type Props = { toolId: Id<"tools">; onDone: () => void };

export const RequestLoanForm = ({ toolId, onDone }: Props) => {
  const [form, setForm] = useState({ startDate: today(), endDate: today(), address: "", note: "" });
  const [sent, setSent] = useState(false);
  const request = useMutation(api.loans.request);
  const { run, error, pending } = useAction();
  const set = (field: keyof typeof form) => (event: { target: { value: string } }) =>
    setForm({ ...form, [field]: event.target.value });

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setSent(await run(() => request({ toolId, ...form })));
  };

  if (sent)
    return (
      <div className="flex flex-col gap-4">
        <p className="text-sm font-medium text-go">{COPY.requestSent}</p>
        <Button onClick={onDone}>{COPY.close}</Button>
      </div>
    );
  return (
    <form onSubmit={submit} className="flex flex-col gap-4">
      <div className="grid grid-cols-2 gap-3">
        <FormField label={COPY.startDate}>
          <Input
            type="date"
            required
            min={today()}
            value={form.startDate}
            onChange={set("startDate")}
          />
        </FormField>
        <FormField label={COPY.endDate}>
          <Input
            type="date"
            required
            min={form.startDate}
            value={form.endDate}
            onChange={set("endDate")}
          />
        </FormField>
      </div>
      <FormField label={COPY.fieldAddress}>
        <Input
          required
          maxLength={TEXT_LIMITS.address}
          value={form.address}
          onChange={set("address")}
        />
      </FormField>
      <FormField label={COPY.fieldBorrowerNote}>
        <Textarea maxLength={TEXT_LIMITS.loanNote} value={form.note} onChange={set("note")} />
      </FormField>
      <ErrorText message={error} />
      <Button type="submit" disabled={pending}>
        {COPY.requestSend}
      </Button>
    </form>
  );
};

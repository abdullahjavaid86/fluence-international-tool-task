"use client";

import { useState, type FormEvent } from "react";
import { useMutation } from "convex/react";
import { api } from "@convex/_generated/api";
import type { Id } from "@convex/_generated/dataModel";
import { COPY } from "@constants/copy";
import { useAction } from "@/hooks/useAction";
import { Button } from "../atoms/Button";
import { Input } from "../atoms/Input";
import { ErrorText } from "../molecules/ErrorText";
import { FormField } from "../molecules/FormField";

const today = () => new Date().toISOString().slice(0, 10);

export const RequestLoanForm = ({ toolId }: { toolId: Id<"tools"> }) => {
  const [range, setRange] = useState({ startDate: today(), endDate: today() });
  const [sent, setSent] = useState(false);
  const request = useMutation(api.loans.request);
  const { run, error, pending } = useAction();

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setSent(await run(() => request({ toolId, ...range })));
  };

  if (sent) return <p className="text-sm font-medium text-go">{COPY.requestSent}</p>;
  return (
    <form onSubmit={submit} className="flex flex-col gap-2">
      <div className="grid grid-cols-2 gap-2">
        <FormField label={COPY.startDate}>
          <Input
            type="date"
            required
            min={today()}
            value={range.startDate}
            onChange={(e) => setRange({ ...range, startDate: e.target.value })}
          />
        </FormField>
        <FormField label={COPY.endDate}>
          <Input
            type="date"
            required
            min={range.startDate}
            value={range.endDate}
            onChange={(e) => setRange({ ...range, endDate: e.target.value })}
          />
        </FormField>
      </div>
      <Button type="submit" disabled={pending}>
        {COPY.requestSend}
      </Button>
      <ErrorText message={error} />
    </form>
  );
};

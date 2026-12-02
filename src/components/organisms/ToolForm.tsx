"use client";

import { useState, type FormEvent } from "react";
import { CATEGORIES } from "@constants/categories";
import { CONDITIONS } from "@constants/conditions";
import { TEXT_LIMITS } from "@constants/app";
import { COPY } from "@constants/copy";
import { useAction } from "@/hooks/useAction";
import { Button } from "../atoms/Button";
import { Input } from "../atoms/Input";
import { Select } from "../atoms/Select";
import { Textarea } from "../atoms/Textarea";
import { ErrorText } from "../molecules/ErrorText";
import { FormField } from "../molecules/FormField";

export type ToolValues = {
  name: string;
  category: (typeof CATEGORIES)[number];
  condition: (typeof CONDITIONS)[number];
  description: string;
};

const EMPTY: ToolValues = {
  name: "",
  category: CATEGORIES[0],
  condition: CONDITIONS[2],
  description: "",
};

type Props = {
  initial?: ToolValues;
  onSave: (values: ToolValues) => Promise<unknown>;
  onDone: () => void;
};

export const ToolForm = ({ initial = EMPTY, onSave, onDone }: Props) => {
  const [values, setValues] = useState(initial);
  const { run, error, pending } = useAction();
  const set = (field: keyof ToolValues) => (event: { target: { value: string } }) =>
    setValues({ ...values, [field]: event.target.value });

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (await run(() => onSave(values))) onDone();
  };

  return (
    <form
      onSubmit={submit}
      className="grid gap-4 rounded-lg border border-line bg-panel p-5 sm:grid-cols-2"
    >
      <FormField label={COPY.fieldName}>
        <Input
          required
          maxLength={TEXT_LIMITS.toolName}
          value={values.name}
          onChange={set("name")}
        />
      </FormField>
      <FormField label={COPY.fieldCategory}>
        <Select options={CATEGORIES} value={values.category} onChange={set("category")} />
      </FormField>
      <FormField label={COPY.fieldCondition}>
        <Select options={CONDITIONS} value={values.condition} onChange={set("condition")} />
      </FormField>
      <FormField label={COPY.fieldDescription}>
        <Textarea
          maxLength={TEXT_LIMITS.toolDescription}
          value={values.description}
          onChange={set("description")}
        />
      </FormField>
      <div className="flex items-center gap-3 sm:col-span-2">
        <Button type="submit" disabled={pending}>
          {COPY.saveTool}
        </Button>
        <Button variant="ghost" onClick={onDone}>
          {COPY.cancel}
        </Button>
        <ErrorText message={error} />
      </div>
    </form>
  );
};

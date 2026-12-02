"use client";

import { useState, type FormEvent } from "react";
import { COPY } from "@constants/copy";
import { MAX_STARS } from "@constants/reviews";
import { useAction } from "@/hooks/useAction";
import { Button } from "../atoms/Button";
import { ErrorText } from "../molecules/ErrorText";
import { RatingField, type RatingValue } from "../molecules/RatingField";

type Props<K extends string> = {
  title: string;
  fields: readonly { key: K; label: string }[];
  onSubmit: (ratings: Record<K, RatingValue>) => Promise<unknown>;
};

// One form, one row: every rating on the loan is submitted together.
export const ReviewForm = <K extends string>({ title, fields, onSubmit }: Props<K>) => {
  const start = Object.fromEntries(fields.map(({ key }) => [key, { stars: MAX_STARS, note: "" }]));
  const [ratings, setRatings] = useState(start as Record<K, RatingValue>);
  const { run, error, pending } = useAction();

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    await run(() => onSubmit(ratings));
  };

  return (
    <form
      onSubmit={submit}
      className="flex flex-col gap-4 rounded-md border border-line bg-board/50 p-4"
    >
      <h3 className="font-display font-semibold">{title}</h3>
      <div className="grid gap-4 sm:grid-cols-3">
        {fields.map(({ key, label }) => (
          <RatingField
            key={key}
            label={label}
            value={ratings[key]}
            onChange={(value) => setRatings({ ...ratings, [key]: value })}
          />
        ))}
      </div>
      <div className="flex items-center gap-3">
        <Button type="submit" disabled={pending}>
          {COPY.reviewSubmit}
        </Button>
        <ErrorText message={error} />
      </div>
    </form>
  );
};

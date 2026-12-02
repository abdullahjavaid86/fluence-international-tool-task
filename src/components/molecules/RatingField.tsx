import { COPY } from "@constants/copy";
import { REVIEW_NOTE_MAX_LENGTH } from "@constants/reviews";
import { Textarea } from "../atoms/Textarea";
import { StarInput } from "./StarInput";

export type RatingValue = { stars: number; note: string };

type Props = { label: string; value: RatingValue; onChange: (value: RatingValue) => void };

export const RatingField = ({ label, value, onChange }: Props) => (
  <fieldset className="flex flex-col gap-1.5">
    <legend className="mb-1 text-sm font-semibold">{label}</legend>
    <StarInput
      label={label}
      value={value.stars}
      onChange={(stars) => onChange({ ...value, stars })}
    />
    <Textarea
      placeholder={COPY.notePlaceholder}
      maxLength={REVIEW_NOTE_MAX_LENGTH}
      value={value.note}
      onChange={(event) => onChange({ ...value, note: event.target.value })}
    />
  </fieldset>
);

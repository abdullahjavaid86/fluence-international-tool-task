import { MAX_STARS } from "@constants/reviews";

const VALUES = Array.from({ length: MAX_STARS }, (_, i) => i + 1);

type Props = { label: string; value: number; onChange: (value: number) => void };

export const StarInput = ({ label, value, onChange }: Props) => (
  <div role="radiogroup" aria-label={label} className="flex gap-1 text-2xl">
    {VALUES.map((star) => (
      <button
        key={star}
        type="button"
        role="radio"
        aria-checked={star === value}
        aria-label={`${star}`}
        onClick={() => onChange(star)}
        className={star <= value ? "text-hazard" : "text-line hover:text-hazard/60"}
      >
        ★
      </button>
    ))}
  </div>
);

import { MAX_STARS } from "@constants/reviews";

const STAR_INDEXES = Array.from({ length: MAX_STARS }, (_, i) => i + 1);

export const Stars = ({ value }: { value: number }) => (
  <span aria-label={`${value} out of ${MAX_STARS} stars`} className="tracking-tight text-hazard">
    {STAR_INDEXES.map((i) => (
      <span key={i} className={i <= Math.round(value) ? "" : "text-line"}>
        ★
      </span>
    ))}
  </span>
);

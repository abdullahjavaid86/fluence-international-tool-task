import { COPY } from "@constants/copy";
import { Stars } from "../atoms/Stars";

export type Rating = { average: number | null; count: number };

export const RatingSummary = ({ label, rating }: { label: string; rating: Rating }) => (
  <span className="flex items-center gap-1.5 text-xs text-ink-soft">
    <span className="font-medium text-ink">{label}</span>
    {rating.average === null ? (
      COPY.noRatings
    ) : (
      <>
        <Stars value={rating.average} />
        {rating.average} ({rating.count})
      </>
    )}
  </span>
);

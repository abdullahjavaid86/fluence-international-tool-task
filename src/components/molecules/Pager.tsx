import { COPY } from "@constants/copy";
import { Button } from "../atoms/Button";

type Props = {
  page: number;
  hasPrev: boolean;
  hasNext: boolean;
  onPrev: () => void;
  onNext: () => void;
};

export const Pager = ({ page, hasPrev, hasNext, onPrev, onNext }: Props) => (
  <div className="flex items-center justify-between gap-3 border-t border-line px-4 py-3 text-sm">
    <span className="text-ink-soft">{COPY.pageLabel(page)}</span>
    <div className="flex gap-2">
      <Button variant="ghost" disabled={!hasPrev} onClick={onPrev}>
        {COPY.previous}
      </Button>
      <Button variant="ghost" disabled={!hasNext} onClick={onNext}>
        {COPY.next}
      </Button>
    </div>
  </div>
);

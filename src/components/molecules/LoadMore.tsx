import { COPY } from "@constants/copy";
import { PAGE_SIZE } from "@constants/app";
import { Button } from "../atoms/Button";

type Props = { status: string; onLoadMore: (count: number) => void };

export const LoadMore = ({ status, onLoadMore }: Props) => {
  if (status === "Exhausted" || status === "LoadingFirstPage") return null;
  return (
    <div className="mt-8 flex justify-center">
      <Button
        variant="ghost"
        disabled={status === "LoadingMore"}
        onClick={() => onLoadMore(PAGE_SIZE.app)}
      >
        {status === "LoadingMore" ? COPY.loadingMore : COPY.loadMore}
      </Button>
    </div>
  );
};

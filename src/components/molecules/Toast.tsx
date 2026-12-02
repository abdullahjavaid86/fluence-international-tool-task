import { COPY } from "@constants/copy";

type Props = { message: string; onDismiss: () => void };

export const Toast = ({ message, onDismiss }: Props) => (
  <div
    role="status"
    className="fixed right-4 bottom-[calc(1rem+env(safe-area-inset-bottom,0px))] z-50 flex max-w-sm items-center gap-4 rounded-lg bg-ink px-4 py-3 text-sm text-white shadow-lg"
  >
    <span>{message}</span>
    <button
      type="button"
      aria-label={COPY.dismiss}
      onClick={onDismiss}
      className="text-white/70 hover:text-white"
    >
      {COPY.closeIcon}
    </button>
  </div>
);

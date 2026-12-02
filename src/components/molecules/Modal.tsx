"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { COPY } from "@constants/copy";

type Props = { open: boolean; title: ReactNode; onClose: () => void; children: ReactNode };

// Native <dialog> gives focus trapping, Escape and a backdrop; text styles are reset because it can open inside table cells.
export const Modal = ({ open, title, onClose, children }: Props) => {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (open) ref.current?.showModal();
    else ref.current?.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(event) => event.target === ref.current && onClose()}
      className="m-auto max-h-[90dvh] w-[calc(100%-2rem)] max-w-lg overflow-y-auto rounded-2xl bg-panel p-0 text-left text-base font-normal whitespace-normal text-ink shadow-2xl backdrop:bg-ink/40 backdrop:backdrop-blur-sm"
    >
      <div className="flex flex-col gap-4 p-6">
        <div className="flex items-start justify-between gap-4">
          <h2 className="font-display text-xl font-bold">{title}</h2>
          <button
            type="button"
            aria-label={COPY.close}
            onClick={onClose}
            className="text-xl text-ink-soft hover:text-ink"
          >
            ×
          </button>
        </div>
        {children}
      </div>
    </dialog>
  );
};

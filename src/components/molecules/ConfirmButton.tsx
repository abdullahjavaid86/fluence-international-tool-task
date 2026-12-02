"use client";

import { useState } from "react";
import { COPY } from "@constants/copy";
import { useAction } from "@/hooks/useAction";
import { Button } from "../atoms/Button";
import { ErrorText } from "./ErrorText";
import { Modal } from "./Modal";

type Props = {
  label: string;
  title: string;
  question: string;
  confirmLabel: string;
  onConfirm: () => Promise<unknown>;
};

// Every destructive action goes through this dialog; it stays open and shows the error if the server refuses.
export const ConfirmButton = ({ label, title, question, confirmLabel, onConfirm }: Props) => {
  const [open, setOpen] = useState(false);
  const { run, error, pending } = useAction();
  const confirm = async () => {
    if (await run(onConfirm)) setOpen(false);
  };

  return (
    <>
      <Button variant="danger" onClick={() => setOpen(true)}>
        {label}
      </Button>
      <Modal open={open} title={title} onClose={() => setOpen(false)}>
        <p className="text-sm">{question}</p>
        <ErrorText message={error} />
        <div className="flex justify-end gap-2">
          <Button variant="ghost" onClick={() => setOpen(false)}>
            {COPY.keep}
          </Button>
          <Button variant="danger" disabled={pending} onClick={() => void confirm()}>
            {confirmLabel}
          </Button>
        </div>
      </Modal>
    </>
  );
};

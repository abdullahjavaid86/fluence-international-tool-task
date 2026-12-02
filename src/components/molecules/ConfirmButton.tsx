"use client";

import { useState } from "react";
import { COPY } from "@constants/copy";
import { Button } from "../atoms/Button";

type Props = { label: string; question: string; confirmLabel: string; onConfirm: () => void };

export const ConfirmButton = ({ label, question, confirmLabel, onConfirm }: Props) => {
  const [asking, setAsking] = useState(false);
  if (!asking)
    return (
      <Button variant="danger" onClick={() => setAsking(true)}>
        {label}
      </Button>
    );
  return (
    <span className="flex flex-wrap items-center gap-2 text-sm">
      {question}
      <Button variant="danger" onClick={onConfirm}>
        {confirmLabel}
      </Button>
      <Button variant="ghost" onClick={() => setAsking(false)}>
        {COPY.cancel}
      </Button>
    </span>
  );
};

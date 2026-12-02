"use client";

import { useState } from "react";
import { errorMessage } from "@/lib/errors";

// Runs an async action and exposes a user-facing error + pending state.
export const useAction = () => {
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const run = async (action: () => Promise<unknown>) => {
    setError(null);
    setPending(true);
    try {
      await action();
      return true;
    } catch (caught) {
      setError(errorMessage(caught));
      return false;
    } finally {
      setPending(false);
    }
  };
  return { run, error, pending };
};

"use client";

import { createContext, useCallback, useEffect, useState, type ReactNode } from "react";
import { TOAST_DURATION_MS } from "@constants/app";
import { Toast } from "../molecules/Toast";

export const ToastContext = createContext<(message: string) => void>(() => {});

// Lives in the root layout so a toast survives client-side redirects.
export const ToastProvider = ({ children }: { children: ReactNode }) => {
  const [message, setMessage] = useState<string | null>(null);
  const show = useCallback((text: string) => setMessage(text), []);
  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(() => setMessage(null), TOAST_DURATION_MS);
    return () => clearTimeout(timer);
  }, [message]);

  return (
    <ToastContext value={show}>
      {children}
      {message && <Toast message={message} onDismiss={() => setMessage(null)} />}
    </ToastContext>
  );
};

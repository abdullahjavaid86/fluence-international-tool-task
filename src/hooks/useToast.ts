"use client";

import { use } from "react";
import { ToastContext } from "@/components/providers/ToastProvider";

export const useToast = () => use(ToastContext);

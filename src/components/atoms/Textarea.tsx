import type { TextareaHTMLAttributes } from "react";
import { INPUT_CLASS } from "./Input";

export const Textarea = (props: TextareaHTMLAttributes<HTMLTextAreaElement>) => (
  <textarea rows={2} className={INPUT_CLASS} {...props} />
);

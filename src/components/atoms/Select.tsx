import type { SelectHTMLAttributes } from "react";
import { INPUT_CLASS } from "./Input";

type Props = SelectHTMLAttributes<HTMLSelectElement> & { options: readonly string[] };

export const Select = ({ options, ...props }: Props) => (
  <select className={INPUT_CLASS} {...props}>
    {options.map((option) => (
      <option key={option}>{option}</option>
    ))}
  </select>
);

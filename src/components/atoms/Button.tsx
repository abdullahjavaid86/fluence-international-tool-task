import type { ButtonHTMLAttributes } from "react";

const VARIANTS = {
  primary: "bg-ink text-white hover:bg-ink-soft",
  accent: "bg-hazard text-ink hover:brightness-95",
  ghost: "bg-transparent text-ink hover:bg-ink/5",
  danger: "bg-transparent text-stop hover:bg-stop/10",
} as const;

type Props = ButtonHTMLAttributes<HTMLButtonElement> & { variant?: keyof typeof VARIANTS };

export const Button = ({
  variant = "primary",
  className = "",
  type = "button",
  ...props
}: Props) => (
  <button
    type={type}
    className={`rounded-lg px-4 py-2 text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${VARIANTS[variant]} ${className}`}
    {...props}
  />
);

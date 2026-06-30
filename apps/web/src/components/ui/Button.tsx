"use client";

import type { ButtonHTMLAttributes } from "react";

type Variant = "primary" | "secondary" | "danger" | "ghost";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
}

const variantStyles: Record<Variant, string> = {
  primary: "bg-[var(--ora-accent)] text-white",
  secondary: "bg-[var(--ora-card)] text-[var(--ora-text)] border border-[var(--ora-border)]",
  danger: "bg-transparent text-[var(--ora-danger)] border border-[var(--ora-danger)]/30",
  ghost: "bg-transparent text-[var(--ora-text)]",
};

export function Button({ variant = "primary", className = "", ...props }: ButtonProps) {
  return (
    <button
      className={`w-full rounded-2xl px-4 py-3.5 text-[15px] font-semibold transition-opacity active:opacity-70 disabled:opacity-40 ${variantStyles[variant]} ${className}`}
      {...props}
    />
  );
}

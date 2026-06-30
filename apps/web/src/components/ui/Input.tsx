import type { InputHTMLAttributes } from "react";

export function Input({ className = "", ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className={`w-full rounded-xl border border-[var(--ora-border)] bg-[var(--ora-bg)] px-3.5 py-3 text-[15px] text-[var(--ora-text)] outline-none placeholder:text-[var(--ora-text-secondary)] ${className}`}
      {...props}
    />
  );
}

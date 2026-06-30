import type { HTMLAttributes } from "react";

export function Card({ className = "", ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={`rounded-2xl border border-[var(--ora-border)] bg-[var(--ora-card)] p-4 ${className}`}
      {...props}
    />
  );
}

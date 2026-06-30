import type { TextareaHTMLAttributes } from "react";

export function Textarea({ className = "", ...props }: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      className={`w-full rounded-xl border border-[var(--ora-border)] bg-[var(--ora-bg)] px-3.5 py-3 text-[15px] text-[var(--ora-text)] outline-none placeholder:text-[var(--ora-text-secondary)] ${className}`}
      rows={4}
      {...props}
    />
  );
}

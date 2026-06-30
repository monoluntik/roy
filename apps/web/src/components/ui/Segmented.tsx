interface SegmentedProps<T extends string> {
  value: T;
  options: { value: T; label: string }[];
  onChange: (value: T) => void;
}

export function Segmented<T extends string>({ value, options, onChange }: SegmentedProps<T>) {
  return (
    <div className="flex gap-1.5">
      {options.map((option) => (
        <button
          key={option.value}
          onClick={() => onChange(option.value)}
          className={`flex-1 rounded-xl px-2 py-2 text-[13px] font-semibold transition-colors ${
            option.value === value
              ? "bg-[var(--ora-accent)] text-white"
              : "border border-[var(--ora-border)] bg-[var(--ora-card)] text-[var(--ora-text-secondary)]"
          }`}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}

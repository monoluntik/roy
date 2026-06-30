"use client";

export interface NavTab<T extends string> {
  id: T;
  label: string;
  icon: string;
}

export function BottomNav<T extends string>({
  tabs,
  active,
  onChange,
}: {
  tabs: NavTab<T>[];
  active: T;
  onChange: (tab: T) => void;
}) {
  return (
    <nav className="fixed inset-x-0 bottom-0 flex border-t border-[var(--ora-border)] bg-[var(--ora-card)] pb-[env(safe-area-inset-bottom)]">
      {tabs.map((tab) => (
        <button
          key={tab.id}
          data-tour-id={`nav-${tab.id}`}
          onClick={() => onChange(tab.id)}
          className={`flex flex-1 flex-col items-center gap-0.5 py-2.5 text-[11px] font-medium ${
            tab.id === active ? "text-[var(--ora-accent)]" : "text-[var(--ora-text-secondary)]"
          }`}
        >
          <span className="text-lg leading-none">{tab.icon}</span>
          {tab.label}
        </button>
      ))}
    </nav>
  );
}

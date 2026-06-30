"use client";

import { useApp } from "../lib/AppContext";
import { SUPPORTED_LANGUAGES, type Lang } from "../lib/i18n";
import type { UserProfile } from "../types";

const LABELS: Record<Lang, string> = { ru: "RU", kk: "KZ", en: "EN", uz: "UZ" };

export function LanguageSwitcher() {
  const { lang, api, setUser } = useApp();

  async function change(next: Lang) {
    if (next === lang) return;
    const updated = await api<UserProfile>("/api/users/me", {
      method: "PATCH",
      body: JSON.stringify({ languageCode: next }),
    });
    setUser(updated);
  }

  return (
    <div className="flex gap-1 rounded-full border border-[var(--ora-border)] bg-[var(--ora-card)] p-1">
      {SUPPORTED_LANGUAGES.map((code) => (
        <button
          key={code}
          onClick={() => change(code)}
          className={`rounded-full px-3 py-1.5 text-[13px] font-semibold transition-colors ${
            code === lang ? "bg-[var(--ora-accent)] text-white" : "text-[var(--ora-text-secondary)]"
          }`}
        >
          {LABELS[code]}
        </button>
      ))}
    </div>
  );
}

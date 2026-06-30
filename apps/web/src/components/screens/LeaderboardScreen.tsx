"use client";

import { useEffect, useState } from "react";
import { useApp } from "../../lib/AppContext";
import { formatMoney } from "../../lib/format";
import type { LeaderboardEntry } from "../../types";
import { Card } from "../ui/Card";

export function LeaderboardScreen() {
  const { t, api } = useApp();
  const [entries, setEntries] = useState<LeaderboardEntry[] | null>(null);

  useEffect(() => {
    api<LeaderboardEntry[]>("/api/leaderboard").then(setEntries);
  }, [api]);

  return (
    <div className="p-4 pb-24">
      <h1 className="mb-4 text-2xl font-bold">{t("leaderboard_title")}</h1>

      {entries !== null && entries.length === 0 && (
        <Card className="py-10 text-center text-sm text-[var(--ora-text-secondary)]">{t("leaderboard_empty")}</Card>
      )}

      <div className="flex flex-col gap-2">
        {(entries ?? []).map((entry, index) => (
          <Card key={index} className="flex items-center gap-3">
            <span className="w-6 text-center text-sm font-bold text-[var(--ora-text-secondary)]">{index + 1}</span>
            <div className="flex-1">
              <p className="font-semibold">{entry.displayName || (entry.username ? `@${entry.username}` : "—")}</p>
              <p className="text-xs text-[var(--ora-text-secondary)]">
                {entry.completedTasks} {t("leaderboard_tasks_label")}
              </p>
            </div>
            <span className="font-bold text-[var(--ora-success)]">{formatMoney(entry.totalPaid, entry.currency)}</span>
          </Card>
        ))}
      </div>
    </div>
  );
}

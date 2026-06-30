"use client";

import { useEffect, useState } from "react";
import { useApp } from "../../lib/AppContext";
import { formatMoney } from "../../lib/format";
import type { Submission, SubmissionStatus } from "../../types";
import { Card } from "../ui/Card";

type TabFilter = SubmissionStatus | "all";

export function MyProjectsScreen({ onBack }: { onBack: () => void }) {
  const { t, api } = useApp();
  const [submissions, setSubmissions] = useState<Submission[] | null>(null);
  const [tab, setTab] = useState<TabFilter>("active");

  useEffect(() => {
    api<Submission[]>("/api/submissions").then(setSubmissions);
  }, [api]);

  const filtered = (submissions ?? []).filter((s) => tab === "all" || s.status === tab);

  const tabs: { id: TabFilter; label: string }[] = [
    { id: "active", label: t("projects_tab_active") },
    { id: "needs_revision", label: t("status_needs_revision") },
    { id: "approved", label: t("projects_tab_approved") },
    { id: "rejected", label: t("projects_tab_rejected") },
    { id: "all", label: t("projects_tab_all") },
  ];

  return (
    <div className="p-4 pb-24">
      <button onClick={onBack} className="mb-4 text-sm text-[var(--ora-text-secondary)]">
        ‹ {t("onb_back")}
      </button>
      <h1 className="mb-4 text-2xl font-bold">{t("tasks_my_projects")}</h1>

      <div className="mb-4 flex gap-1.5 overflow-x-auto rounded-xl bg-[var(--ora-bg)] p-1">
        {tabs.map((tb) => (
          <button
            key={tb.id}
            onClick={() => setTab(tb.id)}
            className={`whitespace-nowrap rounded-lg px-3 py-1.5 text-sm font-medium ${
              tab === tb.id ? "bg-[var(--ora-card)] shadow-sm" : "text-[var(--ora-text-secondary)]"
            }`}
          >
            {tb.label}
          </button>
        ))}
      </div>

      {submissions !== null && filtered.length === 0 && (
        <Card className="py-10 text-center text-sm text-[var(--ora-text-secondary)]">{t("projects_empty")}</Card>
      )}

      <div className="flex flex-col gap-3">
        {filtered.map((s) => (
          <Card key={s.id}>
            <h3 className="font-semibold">{s.task.title}</h3>
            <div className="mt-2 flex items-center justify-between">
              <span className="text-sm font-bold text-[var(--ora-success)]">
                {formatMoney(s.task.priceAmount, s.task.currency)}
              </span>
              <StatusBadge status={s.status} t={t} />
            </div>
            {s.reviewComment && (s.status === "rejected" || s.status === "needs_revision") && (
              <p className="mt-2 text-sm text-[var(--ora-text-secondary)]">{s.reviewComment}</p>
            )}
          </Card>
        ))}
      </div>
    </div>
  );
}

function StatusBadge({ status, t }: { status: SubmissionStatus; t: ReturnType<typeof useApp>["t"] }) {
  const styles: Record<SubmissionStatus, string> = {
    active: "bg-[var(--ora-accent)]/15 text-[var(--ora-accent)]",
    needs_revision: "bg-amber-500/15 text-amber-600",
    approved: "bg-[var(--ora-success)]/15 text-[var(--ora-success)]",
    rejected: "bg-[var(--ora-danger)]/15 text-[var(--ora-danger)]",
  };
  const label: Record<SubmissionStatus, string> = {
    active: t("status_active"),
    needs_revision: t("status_needs_revision"),
    approved: t("status_approved"),
    rejected: t("status_rejected"),
  };
  return <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${styles[status]}`}>{label[status]}</span>;
}

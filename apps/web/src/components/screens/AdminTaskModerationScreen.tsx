"use client";

import { useEffect, useState } from "react";
import { useApp } from "../../lib/AppContext";
import { formatMoney } from "../../lib/format";
import type { TaskForModeration } from "../../types";
import { Button } from "../ui/Button";
import { Card } from "../ui/Card";
import { Textarea } from "../ui/Textarea";

export function AdminTaskModerationScreen({
  onBack,
  openTaskId,
}: {
  onBack: () => void;
  openTaskId?: number;
}) {
  const { t, api } = useApp();
  const [tasks, setTasks] = useState<TaskForModeration[] | null>(null);
  const [selectedId, setSelectedId] = useState<number | undefined>(openTaskId);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function load() {
    const list = await api<TaskForModeration[]>("/api/admin/tasks");
    setTasks(list);
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function moderate(action: "approve" | "reject" | "revision") {
    if (!selectedId) return;
    setSubmitting(true);
    try {
      await api(`/api/admin/tasks/${selectedId}/moderate`, {
        method: "POST",
        body: JSON.stringify({ action, comment: comment || undefined }),
      });
      setSelectedId(undefined);
      setComment("");
      await load();
    } finally {
      setSubmitting(false);
    }
  }

  const selected = tasks?.find((tsk) => tsk.id === selectedId);

  if (selectedId && selected) {
    return (
      <div className="p-4 pb-28">
        <button onClick={() => setSelectedId(undefined)} className="mb-4 text-sm text-[var(--ora-text-secondary)]">
          ‹ {t("onb_back")}
        </button>

        <Card>
          <p className="text-xs text-[var(--ora-text-secondary)]">
            {selected.advertiser.companyName || selected.advertiser.contactName}
          </p>
          <h1 className="mt-1 text-xl font-bold">{selected.title}</h1>
          <p className="mt-2 text-sm font-bold text-[var(--ora-success)]">
            {formatMoney(selected.priceAmount, selected.currency)} × {selected.slotsTotal}
          </p>
          <p className="mt-3 whitespace-pre-wrap text-sm text-[var(--ora-text-secondary)]">{selected.description}</p>
          {selected.requirements && (
            <p className="mt-2 whitespace-pre-wrap text-sm text-[var(--ora-text-secondary)]">{selected.requirements}</p>
          )}
        </Card>

        <div className="mt-4">
          <p className="mb-1.5 text-xs font-medium text-[var(--ora-text-secondary)]">{t("moderation_comment_label")}</p>
          <Textarea value={comment} onChange={(e) => setComment(e.target.value)} placeholder={t("moderation_comment_placeholder")} />
        </div>

        <div className="mt-3 flex flex-col gap-2">
          <Button onClick={() => moderate("approve")} disabled={submitting}>
            ✓ {t("moderation_approve")}
          </Button>
          <Button variant="secondary" onClick={() => moderate("revision")} disabled={submitting || !comment.trim()}>
            ↺ {t("moderation_revision")}
          </Button>
          <Button variant="danger" onClick={() => moderate("reject")} disabled={submitting || !comment.trim()}>
            ✕ {t("moderation_reject")}
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 pb-24">
      <button onClick={onBack} className="mb-4 text-sm text-[var(--ora-text-secondary)]">
        ‹ {t("onb_back")}
      </button>
      <h1 className="mb-4 text-2xl font-bold">{t("admin_tasks_title")}</h1>

      {tasks !== null && tasks.length === 0 && (
        <Card className="py-10 text-center text-sm text-[var(--ora-text-secondary)]">{t("admin_tasks_empty")}</Card>
      )}

      <div className="flex flex-col gap-3">
        {(tasks ?? []).map((tsk) => (
          <Card key={tsk.id} onClick={() => setSelectedId(tsk.id)} className="cursor-pointer">
            <p className="text-xs text-[var(--ora-text-secondary)]">{tsk.advertiser.companyName || tsk.advertiser.contactName}</p>
            <h3 className="font-semibold">{tsk.title}</h3>
            <p className="mt-1 text-sm font-bold text-[var(--ora-success)]">
              {formatMoney(tsk.priceAmount, tsk.currency)} × {tsk.slotsTotal}
            </p>
          </Card>
        ))}
      </div>
    </div>
  );
}

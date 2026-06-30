"use client";

import { useEffect, useState } from "react";
import { useApp } from "../../lib/AppContext";
import { formatMoney } from "../../lib/format";
import type { TaskDetail } from "../../types";
import { Button } from "../ui/Button";
import { Card } from "../ui/Card";
import { Input } from "../ui/Input";

export function TaskDetailScreen({ taskId, onBack }: { taskId: number; onBack: () => void }) {
  const { t, api } = useApp();
  const [task, setTask] = useState<TaskDetail | null>(null);
  const [booking, setBooking] = useState(false);
  const [link, setLink] = useState("");
  const [justBooked, setJustBooked] = useState(false);

  async function load() {
    const data = await api<TaskDetail>(`/api/tasks/${taskId}`);
    setTask(data);
    setLink(data.mySubmissionLink ?? "");
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [taskId]);

  async function handleBook() {
    setBooking(true);
    try {
      await api(`/api/tasks/${taskId}/book`, { method: "POST" });
      setJustBooked(true);
      await load();
    } finally {
      setBooking(false);
    }
  }

  async function handleSubmitLink() {
    if (!task?.mySubmissionId) return;
    await api(`/api/submissions/${task.mySubmissionId}`, {
      method: "PATCH",
      body: JSON.stringify({ submissionLink: link }),
    });
    await load();
  }

  if (!task) return <div className="p-4 text-sm text-[var(--ora-text-secondary)]">…</div>;

  const freeSlots = task.slotsTotal - task.slotsBooked;

  return (
    <div className="p-4 pb-28">
      <button onClick={onBack} className="mb-4 text-sm text-[var(--ora-text-secondary)]">
        ‹ {t("onb_back")}
      </button>

      {justBooked && (
        <div className="mb-3 rounded-xl bg-[var(--ora-success)]/15 px-4 py-3 text-sm font-semibold text-[var(--ora-success)]">
          ✓ {t("task_booked_badge")}
        </div>
      )}

      <div className="mb-4 flex gap-3">
        <Card className="flex-1">
          <p className="text-xs text-[var(--ora-text-secondary)]">{t("task_tariff_label")}</p>
          <p className="mt-1 text-lg font-bold">{formatMoney(task.priceAmount, task.currency)}</p>
        </Card>
        <Card className="flex-1">
          <p className="text-xs text-[var(--ora-text-secondary)]">{t("task_slots_label")}</p>
          <p className="mt-1 text-lg font-bold">
            {freeSlots}/{task.slotsTotal}
          </p>
        </Card>
      </div>

      <span className="mb-2 inline-block rounded-full bg-[var(--ora-bg)] px-2.5 py-1 text-xs font-medium capitalize">
        {task.platform}
      </span>
      <h1 className="text-xl font-bold leading-snug">{task.title}</h1>

      <Card className="mt-4">
        <h2 className="font-semibold">{t("task_requirements_title")}</h2>
        <p className="mt-2 whitespace-pre-wrap text-sm text-[var(--ora-text-secondary)]">{task.description}</p>
        {task.requirements && (
          <p className="mt-3 whitespace-pre-wrap text-sm text-[var(--ora-text-secondary)]">{task.requirements}</p>
        )}
      </Card>

      <div className="fixed inset-x-0 bottom-0 border-t border-[var(--ora-border)] bg-[var(--ora-card)] p-4 pb-[calc(env(safe-area-inset-bottom)+1rem)]">
        {task.mySubmissionStatus === null && (
          <Button onClick={handleBook} disabled={booking || freeSlots <= 0}>
            {t("task_book_button")}
          </Button>
        )}

        {task.mySubmissionStatus === "active" && !task.mySubmissionLink && (
          <div className="flex flex-col gap-2">
            <Input value={link} onChange={(e) => setLink(e.target.value)} placeholder={t("task_link_placeholder")} />
            <Button onClick={handleSubmitLink} disabled={!link.trim()}>
              {t("task_link_submit")}
            </Button>
          </div>
        )}

        {task.mySubmissionStatus === "active" && task.mySubmissionLink && (
          <p className="text-center text-sm font-medium text-[var(--ora-text-secondary)]">{t("task_link_sent")}</p>
        )}

        {task.mySubmissionStatus === "needs_revision" && (
          <div className="flex flex-col gap-2">
            {task.mySubmissionComment && (
              <p className="text-sm text-amber-600">{task.mySubmissionComment}</p>
            )}
            <Input value={link} onChange={(e) => setLink(e.target.value)} placeholder={t("task_link_placeholder")} />
            <Button onClick={handleSubmitLink} disabled={!link.trim()}>
              {t("task_link_submit")}
            </Button>
          </div>
        )}

        {task.mySubmissionStatus === "approved" && (
          <p className="text-center text-sm font-semibold text-[var(--ora-success)]">{t("status_approved")}</p>
        )}

        {task.mySubmissionStatus === "rejected" && (
          <p className="text-center text-sm font-semibold text-[var(--ora-danger)]">{t("status_rejected")}</p>
        )}
      </div>
    </div>
  );
}

"use client";

import { useEffect, useState } from "react";
import { useApp } from "../../lib/AppContext";
import { formatMoney } from "../../lib/format";
import type { AdvertiserTask, AdvertiserTaskDetail, TaskStatus } from "../../types";
import { Button } from "../ui/Button";
import { Card } from "../ui/Card";
import { Input } from "../ui/Input";
import { Textarea } from "../ui/Textarea";

interface EditForm {
  title: string;
  description: string;
  requirements: string;
  priceAmount: string;
  slotsTotal: string;
}

export function MyAdvertiserTasksScreen({ onBack }: { onBack: () => void }) {
  const { t, api, advertiserProfile } = useApp();
  const [tasks, setTasks] = useState<AdvertiserTask[] | null>(null);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editForm, setEditForm] = useState<EditForm | null>(null);

  async function load() {
    const list = await api<AdvertiserTask[]>("/api/advertiser/tasks");
    setTasks(list);
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function startEditing(id: number) {
    const detail = await api<AdvertiserTaskDetail>(`/api/advertiser/tasks/${id}`);
    setEditForm({
      title: detail.title,
      description: detail.description,
      requirements: detail.requirements ?? "",
      priceAmount: String(detail.priceAmount),
      slotsTotal: String(detail.slotsTotal),
    });
    setEditingId(id);
  }

  async function handleResubmit(id: number) {
    if (!editForm) return;
    await api(`/api/advertiser/tasks/${id}`, {
      method: "PATCH",
      body: JSON.stringify({
        title: editForm.title,
        description: editForm.description,
        requirements: editForm.requirements || undefined,
        priceAmount: Number(editForm.priceAmount),
        slotsTotal: Number(editForm.slotsTotal),
        resubmit: true,
      }),
    });
    setEditingId(null);
    setEditForm(null);
    await load();
  }

  const canResubmit =
    !!editForm && editForm.title.trim() && editForm.description.trim() && editForm.priceAmount && editForm.slotsTotal;

  return (
    <div className="p-4 pb-24">
      <button onClick={onBack} className="mb-4 text-sm text-[var(--ora-text-secondary)]">
        ‹ {t("onb_back")}
      </button>
      <h1 className="mb-4 text-2xl font-bold">{t("adv_my_tasks_title")}</h1>

      {tasks !== null && tasks.length === 0 && (
        <Card className="py-10 text-center text-sm text-[var(--ora-text-secondary)]">{t("adv_my_tasks_empty")}</Card>
      )}

      <div className="flex flex-col gap-3">
        {(tasks ?? []).map((task) => (
          <Card key={task.id}>
            <h3 className="font-semibold">{task.title}</h3>
            <div className="mt-2 flex items-center justify-between">
              <span className="text-sm font-bold text-[var(--ora-success)]">
                {formatMoney(task.priceAmount, advertiserProfile?.currency ?? task.currency)}
              </span>
              <StatusBadge status={task.status} t={t} />
            </div>
            <p className="mt-1 text-xs text-[var(--ora-text-secondary)]">
              {task.slotsBooked}/{task.slotsTotal}
            </p>

            {task.moderatorComment && (task.status === "rejected" || task.status === "needs_revision") && (
              <p className="mt-2 text-sm text-amber-600">{task.moderatorComment}</p>
            )}

            {task.status === "needs_revision" && (
              <div className="mt-2">
                {editingId === task.id && editForm ? (
                  <div className="flex flex-col gap-3">
                    <Field label={t("task_create_title_label")}>
                      <Input value={editForm.title} onChange={(e) => setEditForm({ ...editForm, title: e.target.value })} />
                    </Field>
                    <Field label={t("task_create_description_label")}>
                      <Textarea
                        value={editForm.description}
                        onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
                      />
                    </Field>
                    <Field label={t("task_create_requirements_label")}>
                      <Textarea
                        value={editForm.requirements}
                        onChange={(e) => setEditForm({ ...editForm, requirements: e.target.value })}
                      />
                    </Field>
                    <Field label={t("task_create_price_label")}>
                      <Input
                        value={editForm.priceAmount}
                        onChange={(e) => setEditForm({ ...editForm, priceAmount: e.target.value.replace(/\D/g, "") })}
                        inputMode="numeric"
                      />
                    </Field>
                    <Field label={t("task_create_slots_label")}>
                      <Input
                        value={editForm.slotsTotal}
                        onChange={(e) => setEditForm({ ...editForm, slotsTotal: e.target.value.replace(/\D/g, "") })}
                        inputMode="numeric"
                      />
                    </Field>
                    <Button onClick={() => handleResubmit(task.id)} disabled={!canResubmit}>
                      {t("adv_task_resubmit_button")}
                    </Button>
                  </div>
                ) : (
                  <Button variant="secondary" onClick={() => startEditing(task.id)}>
                    {t("adv_task_resubmit_button")}
                  </Button>
                )}
              </div>
            )}
          </Card>
        ))}
      </div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="mb-1.5 text-xs font-medium text-[var(--ora-text-secondary)]">{label}</p>
      {children}
    </div>
  );
}

function StatusBadge({ status, t }: { status: TaskStatus; t: ReturnType<typeof useApp>["t"] }) {
  const styles: Record<TaskStatus, string> = {
    pending_review: "bg-[var(--ora-accent)]/15 text-[var(--ora-accent)]",
    active: "bg-[var(--ora-success)]/15 text-[var(--ora-success)]",
    needs_revision: "bg-amber-500/15 text-amber-600",
    rejected: "bg-[var(--ora-danger)]/15 text-[var(--ora-danger)]",
    archived: "bg-[var(--ora-bg)] text-[var(--ora-text-secondary)]",
  };
  const labels: Record<TaskStatus, string> = {
    pending_review: t("adv_task_status_pending_review"),
    active: t("adv_task_status_active"),
    needs_revision: t("adv_task_status_needs_revision"),
    rejected: t("adv_task_status_rejected"),
    archived: t("adv_task_status_archived"),
  };
  return <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${styles[status]}`}>{labels[status]}</span>;
}

"use client";

import { useEffect, useState } from "react";
import { useApp } from "../../lib/AppContext";
import { daysLeft, formatMoney } from "../../lib/format";
import type { Task } from "../../types";
import { Card } from "../ui/Card";
import { MyProjectsScreen } from "./MyProjectsScreen";
import { TaskDetailScreen } from "./TaskDetailScreen";

type View = { name: "list" } | { name: "detail"; taskId: number } | { name: "my-projects" };

export function TasksScreen() {
  const { t, api } = useApp();
  const [tasks, setTasks] = useState<Task[] | null>(null);
  const [view, setView] = useState<View>({ name: "list" });

  useEffect(() => {
    if (view.name === "list") {
      api<Task[]>("/api/tasks").then(setTasks);
    }
  }, [view, api]);

  if (view.name === "detail") {
    return <TaskDetailScreen taskId={view.taskId} onBack={() => setView({ name: "list" })} />;
  }
  if (view.name === "my-projects") {
    return <MyProjectsScreen onBack={() => setView({ name: "list" })} />;
  }

  const now = Date.now();
  const active = (tasks ?? []).filter(
    (tk) => tk.slotsBooked < tk.slotsTotal && (!tk.expiresAt || new Date(tk.expiresAt).getTime() > now),
  );
  const completed = (tasks ?? []).filter((tk) => !active.includes(tk));

  return (
    <div className="p-4 pb-24">
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-2xl font-bold">{t("nav_tasks")}</h1>
        <button
          onClick={() => setView({ name: "my-projects" })}
          className="rounded-full border border-[var(--ora-border)] bg-[var(--ora-card)] px-3 py-1.5 text-sm font-medium"
        >
          💼 {t("tasks_my_projects")} ›
        </button>
      </div>

      {tasks === null && <p className="text-sm text-[var(--ora-text-secondary)]">…</p>}

      {tasks !== null && active.length === 0 && (
        <Card className="flex flex-col items-center gap-2 py-10 text-center">
          <span className="text-3xl">🎉</span>
          <p className="font-semibold">{t("tasks_empty_title")}</p>
          <p className="text-sm text-[var(--ora-text-secondary)]">{t("tasks_empty_subtitle")}</p>
        </Card>
      )}

      <div className="flex flex-col gap-3">
        {active.map((task, i) => (
          <div key={task.id} data-tour-id={i === 0 ? "first-task-card" : undefined}>
            <TaskCard task={task} onClick={() => setView({ name: "detail", taskId: task.id })} t={t} />
          </div>
        ))}
      </div>

      {completed.length > 0 && (
        <details className="mt-5">
          <summary className="cursor-pointer list-none text-sm font-semibold text-[var(--ora-text-secondary)]">
            {t("tasks_completed")} <span className="font-normal">— {t("tasks_completed_sub")}</span>
          </summary>
          <div className="mt-3 flex flex-col gap-3 opacity-60">
            {completed.map((task) => (
              <TaskCard key={task.id} task={task} onClick={() => setView({ name: "detail", taskId: task.id })} t={t} />
            ))}
          </div>
        </details>
      )}
    </div>
  );
}

function TaskCard({ task, onClick, t }: { task: Task; onClick: () => void; t: ReturnType<typeof useApp>["t"] }) {
  const left = daysLeft(task.expiresAt);
  return (
    <Card onClick={onClick} className="cursor-pointer">
      <h3 className="font-semibold leading-snug">{task.title}</h3>
      <div className="mt-2 flex items-center gap-2">
        <span className="rounded-full bg-[var(--ora-bg)] px-2.5 py-1 text-xs font-medium capitalize">
          {task.platform}
        </span>
      </div>
      <div className="mt-3 flex items-center justify-between">
        <span className="rounded-full bg-[var(--ora-success)]/15 px-2.5 py-1 text-sm font-bold text-[var(--ora-success)]">
          {formatMoney(task.priceAmount, task.currency)}
        </span>
        {left !== null && <span className="text-xs text-[var(--ora-text-secondary)]">{t("tasks_expires_days", { n: left })}</span>}
      </div>
      <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[var(--ora-bg)]">
        <div
          className="h-full rounded-full bg-[var(--ora-accent)]"
          style={{ width: `${Math.min(100, (task.slotsBooked / task.slotsTotal) * 100)}%` }}
        />
      </div>
    </Card>
  );
}

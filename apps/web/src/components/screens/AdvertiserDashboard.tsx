"use client";

import { useEffect, useState } from "react";
import { useApp } from "../../lib/AppContext";
import { formatMoney } from "../../lib/format";
import { Button } from "../ui/Button";
import { Card } from "../ui/Card";
import { CreateTaskScreen } from "./CreateTaskScreen";
import { MyAdvertiserTasksScreen } from "./MyAdvertiserTasksScreen";
import { TopupScreen } from "./TopupScreen";

type View = "main" | "topup" | "create-task" | "my-tasks";

export function AdvertiserDashboard() {
  const { t, advertiserProfile, refreshAdvertiserProfile } = useApp();
  const [view, setView] = useState<View>("main");

  useEffect(() => {
    if (view === "main") refreshAdvertiserProfile();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [view]);

  if (view === "topup") return <TopupScreen onBack={() => setView("main")} />;
  if (view === "create-task") return <CreateTaskScreen onBack={() => setView("main")} />;
  if (view === "my-tasks") return <MyAdvertiserTasksScreen onBack={() => setView("main")} />;

  if (!advertiserProfile) return <div className="p-4 text-sm text-[var(--ora-text-secondary)]">…</div>;

  return (
    <div className="p-4 pb-24">
      <h1 className="mb-4 text-2xl font-bold">{t("adv_dashboard_title")}</h1>

      <Card>
        <p className="text-xs text-[var(--ora-text-secondary)]">{t("adv_balance_label")}</p>
        <p className="mt-1 text-3xl font-black">{formatMoney(advertiserProfile.balance, advertiserProfile.currency)}</p>
        <div className="mt-4 flex gap-2">
          <Button onClick={() => setView("topup")}>↗ {t("adv_topup_button")}</Button>
          <Button variant="secondary" onClick={() => setView("create-task")}>
            + {t("adv_create_task_button")}
          </Button>
        </div>
      </Card>

      <button
        onClick={() => setView("my-tasks")}
        className="mt-3 w-full rounded-2xl border border-[var(--ora-border)] bg-[var(--ora-card)] px-4 py-3.5 text-left text-[15px] font-medium"
      >
        💼 {t("adv_my_tasks_title")} ›
      </button>
    </div>
  );
}

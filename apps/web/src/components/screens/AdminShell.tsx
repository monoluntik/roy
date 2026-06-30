"use client";

import { useState } from "react";
import { useApp } from "../../lib/AppContext";
import { Card } from "../ui/Card";
import { AdminRolesScreen } from "./AdminRolesScreen";
import { AdminSubmissionModerationScreen } from "./AdminSubmissionModerationScreen";
import { AdminTaskModerationScreen } from "./AdminTaskModerationScreen";
import { AdminWithdrawalsScreen } from "./AdminWithdrawalsScreen";

type View = "menu" | "roles" | "tasks" | "submissions" | "withdrawals";

function parseInitialParam(param?: string): { view: View; id?: number } {
  if (!param) return { view: "menu" };
  const [prefix, idStr] = param.split("_");
  const id = Number(idStr);
  if (prefix === "mtask") return { view: "tasks", id };
  if (prefix === "msub") return { view: "submissions", id };
  if (prefix === "wd") return { view: "withdrawals", id };
  return { view: "menu" };
}

export function AdminShell({ initialParam }: { initialParam?: string }) {
  const { t, user } = useApp();
  const parsed = parseInitialParam(initialParam);
  const [view, setView] = useState<View>(parsed.view);
  const [openId] = useState<number | undefined>(parsed.id);

  if (!user) return null;

  const isAdmin = user.role === "admin" || user.role === "superadmin";
  const canModerate = isAdmin || user.role === "moderator";
  const canCash = isAdmin || user.role === "cashier";

  if (view === "tasks") return <AdminTaskModerationScreen onBack={() => setView("menu")} openTaskId={openId} />;
  if (view === "submissions")
    return <AdminSubmissionModerationScreen onBack={() => setView("menu")} openSubmissionId={openId} />;
  if (view === "withdrawals")
    return <AdminWithdrawalsScreen onBack={() => setView("menu")} openWithdrawalId={openId} />;
  if (view === "roles") return <AdminRolesScreen onBack={() => setView("menu")} />;

  return (
    <div className="p-4 pb-24">
      <h1 className="mb-4 text-2xl font-bold">{t("admin_panel_title")}</h1>

      <div className="flex flex-col gap-2">
        {canModerate && (
          <Card onClick={() => setView("tasks")} className="cursor-pointer">
            📋 {t("admin_tasks_title")}
          </Card>
        )}
        {canModerate && (
          <Card onClick={() => setView("submissions")} className="cursor-pointer">
            ✅ {t("admin_submissions_title")}
          </Card>
        )}
        {canCash && (
          <Card onClick={() => setView("withdrawals")} className="cursor-pointer">
            💸 {t("admin_withdrawals_title")}
          </Card>
        )}
        {isAdmin && (
          <Card onClick={() => setView("roles")} className="cursor-pointer">
            🔑 {t("admin_grant_title")}
          </Card>
        )}
      </div>
    </div>
  );
}

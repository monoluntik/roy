"use client";

import { useEffect, useState } from "react";
import { useApp } from "../../lib/AppContext";
import type { StaffRole } from "../../types";
import { Button } from "../ui/Button";
import { Card } from "../ui/Card";
import { Input } from "../ui/Input";
import { Segmented } from "../ui/Segmented";

interface StaffMember {
  id: number;
  telegramId: string;
  displayName: string | null;
  username: string | null;
  role: StaffRole;
}

const GRANTABLE_ROLES: StaffRole[] = ["admin", "moderator", "cashier", "none"];

export function AdminRolesScreen({ onBack }: { onBack: () => void }) {
  const { t, api } = useApp();
  const [identifier, setIdentifier] = useState("");
  const [role, setRole] = useState<StaffRole>("moderator");
  const [staff, setStaff] = useState<StaffMember[]>([]);
  const [message, setMessage] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function load() {
    const list = await api<StaffMember[]>("/api/admin/staff");
    setStaff(list);
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function handleGrant() {
    setSubmitting(true);
    setMessage(null);
    try {
      await api("/api/admin/roles", { method: "POST", body: JSON.stringify({ identifier, role }) });
      setMessage(t("admin_grant_success"));
      setIdentifier("");
      await load();
    } catch (e) {
      setMessage(e instanceof Error ? e.message : "Error");
    } finally {
      setSubmitting(false);
    }
  }

  const roleLabel: Record<StaffRole, string> = {
    none: t("admin_role_none"),
    admin: t("admin_role_admin"),
    superadmin: t("admin_role_superadmin"),
    moderator: t("admin_role_moderator"),
    cashier: t("admin_role_cashier"),
  };

  return (
    <div className="p-4 pb-24">
      <button onClick={onBack} className="mb-4 text-sm text-[var(--ora-text-secondary)]">
        ‹ {t("onb_back")}
      </button>
      <h1 className="mb-4 text-2xl font-bold">{t("admin_grant_title")}</h1>

      <Card>
        <p className="mb-1.5 text-xs font-medium text-[var(--ora-text-secondary)]">{t("admin_grant_input_label")}</p>
        <Input value={identifier} onChange={(e) => setIdentifier(e.target.value)} placeholder="@username" />

        <p className="mb-1.5 mt-3 text-xs font-medium text-[var(--ora-text-secondary)]">{t("admin_role_title")}</p>
        <Segmented
          value={role}
          onChange={setRole}
          options={GRANTABLE_ROLES.map((r) => ({ value: r, label: roleLabel[r] }))}
        />

        {message && <p className="mt-3 text-sm text-[var(--ora-text-secondary)]">{message}</p>}

        <Button className="mt-3" onClick={handleGrant} disabled={!identifier.trim() || submitting}>
          {t("admin_grant_button")}
        </Button>
      </Card>

      <div className="mt-5 flex flex-col gap-2">
        {staff.map((s) => (
          <Card key={s.id} className="flex items-center justify-between">
            <div>
              <p className="font-medium">{s.displayName || (s.username ? `@${s.username}` : s.telegramId)}</p>
            </div>
            <span className="text-sm font-semibold text-[var(--ora-accent)]">{roleLabel[s.role]}</span>
          </Card>
        ))}
      </div>
    </div>
  );
}

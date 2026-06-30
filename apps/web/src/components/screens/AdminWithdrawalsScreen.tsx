"use client";

import { useEffect, useRef, useState } from "react";
import { useApp } from "../../lib/AppContext";
import { formatMoney } from "../../lib/format";
import type { WithdrawalForCashier } from "../../types";
import { Button } from "../ui/Button";
import { Card } from "../ui/Card";
import { Textarea } from "../ui/Textarea";

export function AdminWithdrawalsScreen({
  onBack,
  openWithdrawalId,
}: {
  onBack: () => void;
  openWithdrawalId?: number;
}) {
  const { t, api } = useApp();
  const [withdrawals, setWithdrawals] = useState<WithdrawalForCashier[] | null>(null);
  const [selectedId, setSelectedId] = useState<number | undefined>(openWithdrawalId);
  const [reason, setReason] = useState("");
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  async function load() {
    const list = await api<WithdrawalForCashier[]>("/api/admin/withdrawals");
    setWithdrawals(list);
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function handleMarkDone(file: File) {
    if (!selectedId) return;
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("prefix", "payout-receipt");
      const { url } = await api<{ url: string }>("/api/uploads", { method: "POST", body: formData });

      await api(`/api/admin/withdrawals/${selectedId}/process`, {
        method: "POST",
        body: JSON.stringify({ action: "done", receiptFileUrl: url }),
      });
      setSelectedId(undefined);
      await load();
    } finally {
      setUploading(false);
    }
  }

  async function handleReject() {
    if (!selectedId || !reason.trim()) return;
    await api(`/api/admin/withdrawals/${selectedId}/process`, {
      method: "POST",
      body: JSON.stringify({ action: "reject", rejectionReason: reason }),
    });
    setSelectedId(undefined);
    setReason("");
    await load();
  }

  const selected = withdrawals?.find((w) => w.id === selectedId);

  if (selectedId && selected) {
    return (
      <div className="p-4 pb-28">
        <button onClick={() => setSelectedId(undefined)} className="mb-4 text-sm text-[var(--ora-text-secondary)]">
          ‹ {t("onb_back")}
        </button>

        <Card>
          <p className="text-xs text-[var(--ora-text-secondary)]">
            {selected.user.displayName || (selected.user.username ? `@${selected.user.username}` : "")}
          </p>
          <p className="mt-1 text-2xl font-bold">{formatMoney(selected.amount, selected.currency)}</p>
          <p className="mt-2 text-sm text-[var(--ora-text-secondary)]">{t("withdrawal_requisites_label")}</p>
          <p className="text-sm">{selected.requisites}</p>
        </Card>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*,.pdf"
          className="hidden"
          onChange={(e) => e.target.files?.[0] && handleMarkDone(e.target.files[0])}
        />
        <Button className="mt-4" onClick={() => fileInputRef.current?.click()} disabled={uploading}>
          📎 {t("withdrawal_receipt_upload")} → {t("withdrawal_mark_done")}
        </Button>

        <div className="mt-4">
          <Textarea value={reason} onChange={(e) => setReason(e.target.value)} placeholder={t("moderation_comment_placeholder")} />
          <Button variant="danger" className="mt-2" onClick={handleReject} disabled={!reason.trim()}>
            ✕ {t("withdrawal_mark_rejected")}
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
      <h1 className="mb-4 text-2xl font-bold">{t("admin_withdrawals_title")}</h1>

      {withdrawals !== null && withdrawals.length === 0 && (
        <Card className="py-10 text-center text-sm text-[var(--ora-text-secondary)]">{t("admin_withdrawals_empty")}</Card>
      )}

      <div className="flex flex-col gap-3">
        {(withdrawals ?? []).map((w) => (
          <Card key={w.id} onClick={() => setSelectedId(w.id)} className="cursor-pointer">
            <p className="text-xs text-[var(--ora-text-secondary)]">
              {w.user.displayName || (w.user.username ? `@${w.user.username}` : "")}
            </p>
            <p className="mt-1 font-bold">{formatMoney(w.amount, w.currency)}</p>
          </Card>
        ))}
      </div>
    </div>
  );
}

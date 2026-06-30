"use client";

import { useEffect, useRef, useState } from "react";
import { useApp } from "../../lib/AppContext";
import { formatMoney } from "../../lib/format";
import type { Topup, TopupStatus } from "../../types";
import { Button } from "../ui/Button";
import { Card } from "../ui/Card";
import { Input } from "../ui/Input";

export function TopupScreen({ onBack }: { onBack: () => void }) {
  const { t, api, advertiserProfile } = useApp();
  const [amount, setAmount] = useState("");
  const [pendingTopupId, setPendingTopupId] = useState<number | null>(null);
  const [topups, setTopups] = useState<Topup[]>([]);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  async function load() {
    const list = await api<Topup[]>("/api/advertiser/topups");
    setTopups(list);
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function handlePaid() {
    const created = await api<{ id: number }>("/api/advertiser/topups", {
      method: "POST",
      body: JSON.stringify({ amount: Number(amount) }),
    });
    setPendingTopupId(created.id);
    await load();
  }

  async function handleFileSelected(file: File) {
    if (!pendingTopupId) return;
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("prefix", "topup-proof");
      const { url } = await api<{ url: string }>("/api/uploads", { method: "POST", body: formData });

      await api(`/api/advertiser/topups/${pendingTopupId}/proof`, {
        method: "PATCH",
        body: JSON.stringify({ proofFileUrl: url }),
      });
      setPendingTopupId(null);
      setAmount("");
      await load();
    } finally {
      setUploading(false);
    }
  }

  const requisites = process.env.NEXT_PUBLIC_TOPUP_REQUISITES;

  return (
    <div className="p-4 pb-24">
      <button onClick={onBack} className="mb-4 text-sm text-[var(--ora-text-secondary)]">
        ‹ {t("onb_back")}
      </button>
      <h1 className="mb-4 text-2xl font-bold">{t("topup_title")}</h1>

      <Card>
        <h2 className="font-semibold">{t("topup_requisites_title")}</h2>
        <p className="mt-2 whitespace-pre-wrap text-sm text-[var(--ora-text-secondary)]">
          {requisites || "—"}
        </p>
      </Card>

      {!pendingTopupId ? (
        <Card className="mt-3">
          <p className="mb-1.5 text-xs font-medium text-[var(--ora-text-secondary)]">{t("topup_amount_label")}</p>
          <Input value={amount} onChange={(e) => setAmount(e.target.value.replace(/\D/g, ""))} inputMode="numeric" />
          <Button className="mt-3" onClick={handlePaid} disabled={!amount}>
            {t("topup_paid_button")}
          </Button>
        </Card>
      ) : (
        <Card className="mt-3">
          <p className="font-semibold">{t("topup_upload_title")}</p>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*,.pdf"
            className="hidden"
            onChange={(e) => e.target.files?.[0] && handleFileSelected(e.target.files[0])}
          />
          <Button className="mt-3" onClick={() => fileInputRef.current?.click()} disabled={uploading}>
            {t("topup_upload_button")}
          </Button>
        </Card>
      )}

      {topups.length > 0 && (
        <div className="mt-5">
          <h2 className="mb-2 font-semibold">{t("topup_history_title")}</h2>
          <div className="flex flex-col gap-2">
            {topups.map((tp) => (
              <Card key={tp.id} className="flex items-center justify-between">
                <span className="font-medium">
                  {advertiserProfile ? formatMoney(tp.amount, advertiserProfile.currency) : tp.amount}
                </span>
                <TopupStatusBadge status={tp.status} t={t} />
              </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function TopupStatusBadge({ status, t }: { status: TopupStatus; t: ReturnType<typeof useApp>["t"] }) {
  const styles: Record<TopupStatus, string> = {
    awaiting_proof: "bg-[var(--ora-bg)] text-[var(--ora-text-secondary)]",
    pending_review: "bg-[var(--ora-accent)]/15 text-[var(--ora-accent)]",
    confirmed: "bg-[var(--ora-success)]/15 text-[var(--ora-success)]",
    rejected: "bg-[var(--ora-danger)]/15 text-[var(--ora-danger)]",
  };
  const labels: Record<TopupStatus, string> = {
    awaiting_proof: t("topup_status_awaiting_proof"),
    pending_review: t("topup_status_pending_review"),
    confirmed: t("topup_status_confirmed"),
    rejected: t("topup_status_rejected"),
  };
  return <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${styles[status]}`}>{labels[status]}</span>;
}

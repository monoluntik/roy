"use client";

import { useState } from "react";
import { useApp } from "../../lib/AppContext";
import { Button } from "../ui/Button";
import { Input } from "../ui/Input";
import { Segmented } from "../ui/Segmented";
import { Textarea } from "../ui/Textarea";

const PLATFORMS = ["instagram", "tiktok", "threads", "youtube_shorts", "likee"];

export function CreateTaskScreen({ onBack }: { onBack: () => void }) {
  const { t, api } = useApp();
  const [platform, setPlatform] = useState(PLATFORMS[0]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [requirements, setRequirements] = useState("");
  const [priceAmount, setPriceAmount] = useState("");
  const [slotsTotal, setSlotsTotal] = useState("");
  const [audience, setAudience] = useState<"all" | "user" | "blogger">("all");
  const [durationDays, setDurationDays] = useState("7");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const canSubmit = title.trim() && description.trim() && priceAmount && slotsTotal;

  async function handleSubmit() {
    setSubmitting(true);
    try {
      await api("/api/advertiser/tasks", {
        method: "POST",
        body: JSON.stringify({
          title,
          description,
          requirements: requirements || undefined,
          platform,
          priceAmount: Number(priceAmount),
          slotsTotal: Number(slotsTotal),
          audience,
          durationDays: Number(durationDays) || 7,
        }),
      });
      setSubmitted(true);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="p-4 pb-24">
      <button onClick={onBack} className="mb-4 text-sm text-[var(--ora-text-secondary)]">
        ‹ {t("onb_back")}
      </button>
      <h1 className="mb-4 text-2xl font-bold">{t("task_create_title")}</h1>

      {submitted ? (
        <p className="text-center text-sm font-semibold text-[var(--ora-success)]">{t("adv_task_status_pending_review")}</p>
      ) : (
        <div className="flex flex-col gap-4">
          <Field label={t("task_create_platform_label")}>
            <Segmented value={platform} onChange={setPlatform} options={PLATFORMS.map((p) => ({ value: p, label: p }))} />
          </Field>
          <Field label={t("task_create_title_label")}>
            <Input value={title} onChange={(e) => setTitle(e.target.value)} />
          </Field>
          <Field label={t("task_create_description_label")}>
            <Textarea value={description} onChange={(e) => setDescription(e.target.value)} />
          </Field>
          <Field label={t("task_create_requirements_label")}>
            <Textarea value={requirements} onChange={(e) => setRequirements(e.target.value)} />
          </Field>
          <Field label={t("task_create_price_label")}>
            <Input value={priceAmount} onChange={(e) => setPriceAmount(e.target.value.replace(/\D/g, ""))} inputMode="numeric" />
          </Field>
          <Field label={t("task_create_slots_label")}>
            <Input value={slotsTotal} onChange={(e) => setSlotsTotal(e.target.value.replace(/\D/g, ""))} inputMode="numeric" />
          </Field>
          <Field label={t("task_create_audience_label")}>
            <Segmented
              value={audience}
              onChange={setAudience}
              options={[
                { value: "all", label: t("audience_all") },
                { value: "user", label: t("audience_user") },
                { value: "blogger", label: t("audience_blogger") },
              ]}
            />
          </Field>
          <Field label={t("task_create_duration_label")}>
            <Input value={durationDays} onChange={(e) => setDurationDays(e.target.value.replace(/\D/g, ""))} inputMode="numeric" />
          </Field>

          <Button onClick={handleSubmit} disabled={!canSubmit || submitting}>
            {t("task_create_submit")}
          </Button>
        </div>
      )}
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

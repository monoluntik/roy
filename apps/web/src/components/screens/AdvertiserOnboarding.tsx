"use client";

import { useState } from "react";
import { useApp } from "../../lib/AppContext";
import type { AdvertiserProfile, Currency } from "../../types";
import { Button } from "../ui/Button";
import { Input } from "../ui/Input";

const CURRENCIES: { value: Currency; label: string }[] = [
  { value: "KZT", label: "Тенге (KZT)" },
  { value: "RUB", label: "Рубль (RUB)" },
  { value: "UZS", label: "Сум (UZS)" },
];

export function AdvertiserOnboarding({ onComplete }: { onComplete: (profile: AdvertiserProfile) => void }) {
  const { t, api } = useApp();
  const [companyName, setCompanyName] = useState("");
  const [contactName, setContactName] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [currency, setCurrency] = useState<Currency>("KZT");
  const [submitting, setSubmitting] = useState(false);

  const canSubmit = companyName.trim() && contactName.trim() && contactPhone.trim();

  async function handleSubmit() {
    setSubmitting(true);
    try {
      const profile = await api<AdvertiserProfile>("/api/advertiser/profile", {
        method: "PATCH",
        body: JSON.stringify({ companyName, contactName, contactPhone, currency, completeOnboarding: true }),
      });
      onComplete(profile);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col p-6">
      <div className="rounded-2xl border border-[var(--ora-border)] bg-[var(--ora-card)] p-5">
        <h1 className="text-xl font-bold">{t("adv_onb_title")}</h1>
        <p className="mt-1 text-sm text-[var(--ora-text-secondary)]">{t("adv_onb_subtitle")}</p>

        <div className="mt-5 flex flex-col gap-4">
          <div>
            <p className="mb-1.5 text-xs font-medium text-[var(--ora-text-secondary)]">{t("adv_onb_company_label")}</p>
            <Input value={companyName} onChange={(e) => setCompanyName(e.target.value)} />
          </div>
          <div>
            <p className="mb-1.5 text-xs font-medium text-[var(--ora-text-secondary)]">{t("adv_onb_contact_label")}</p>
            <Input value={contactName} onChange={(e) => setContactName(e.target.value)} />
          </div>
          <div>
            <p className="mb-1.5 text-xs font-medium text-[var(--ora-text-secondary)]">{t("adv_onb_phone_label")}</p>
            <Input value={contactPhone} onChange={(e) => setContactPhone(e.target.value)} type="tel" />
          </div>
          <div>
            <p className="mb-1.5 text-xs font-medium text-[var(--ora-text-secondary)]">{t("adv_onb_currency_label")}</p>
            <div className="flex flex-col gap-2">
              {CURRENCIES.map((c) => (
                <button
                  key={c.value}
                  onClick={() => setCurrency(c.value)}
                  className={`rounded-xl border px-4 py-3 text-left text-[15px] font-medium ${
                    currency === c.value
                      ? "border-[var(--ora-accent)] text-[var(--ora-accent)]"
                      : "border-[var(--ora-border)] text-[var(--ora-text)]"
                  }`}
                >
                  {c.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="mt-6">
        <Button onClick={handleSubmit} disabled={!canSubmit || submitting}>
          {t("adv_onb_submit")}
        </Button>
      </div>
    </div>
  );
}

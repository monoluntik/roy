"use client";

import { useState } from "react";
import { useApp } from "../../lib/AppContext";
import type { Currency, Gender, UserProfile } from "../../types";
import { LanguageSwitcher } from "../LanguageSwitcher";
import { Button } from "../ui/Button";
import { Input } from "../ui/Input";
import { Segmented } from "../ui/Segmented";

interface FormState {
  displayName: string;
  phone: string;
  gender: Gender | "";
  age: string;
  city: string;
  currency: Currency;
  acceptTerms: boolean;
}

const CURRENCIES: { value: Currency; label: string }[] = [
  { value: "KZT", label: "Тенге (KZT)" },
  { value: "RUB", label: "Рубль (RUB)" },
  { value: "UZS", label: "Сум (UZS)" },
];

export function OnboardingWizard({ onComplete }: { onComplete: (user: UserProfile) => void }) {
  const { t, api } = useApp();
  const [step, setStep] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState<FormState>({
    displayName: "",
    phone: "",
    gender: "",
    age: "",
    city: "",
    currency: "KZT",
    acceptTerms: false,
  });

  function update<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  const canProceed =
    (step === 1 && form.displayName.trim().length > 0 && form.phone.trim().length > 0) ||
    (step === 2 && form.gender !== "" && form.age.trim().length > 0) ||
    (step === 3 && form.city.trim().length > 0) ||
    (step === 4 && form.acceptTerms);

  async function handleSubmit() {
    setSubmitting(true);
    try {
      const updated = await api<UserProfile>("/api/users/me", {
        method: "PATCH",
        body: JSON.stringify({
          displayName: form.displayName,
          phone: form.phone,
          gender: form.gender,
          age: Number(form.age),
          city: form.city,
          currency: form.currency,
          acceptTerms: true,
          completeOnboarding: true,
        }),
      });
      onComplete(updated);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col p-6">
      <div className="flex items-center justify-between">
        <button
          onClick={() => setStep((s) => Math.max(1, s - 1))}
          className={`text-sm text-[var(--ora-text-secondary)] ${step === 1 ? "invisible" : ""}`}
        >
          ← {t("onb_back")}
        </button>
        <LanguageSwitcher />
      </div>

      <div className="mt-6 flex gap-1.5">
        {[1, 2, 3, 4].map((s) => (
          <div
            key={s}
            className={`h-1 flex-1 rounded-full ${s <= step ? "bg-[var(--ora-accent)]" : "bg-[var(--ora-border)]"}`}
          />
        ))}
      </div>
      <p className="mt-2 text-center text-xs font-semibold tracking-wide text-[var(--ora-text-secondary)]">
        {t("onb_step", { n: step })}
      </p>

      <div className="mt-8 flex-1">
        {step === 1 && (
          <Step title={t("onb_contacts_title")} subtitle={t("onb_contacts_subtitle")}>
            <Field label={t("onb_name_label")}>
              <Input value={form.displayName} onChange={(e) => update("displayName", e.target.value)} placeholder="Айгерим" />
            </Field>
            <Field label={t("onb_phone_label")}>
              <Input
                value={form.phone}
                onChange={(e) => update("phone", e.target.value)}
                placeholder="+7 700 000 00 00"
                type="tel"
              />
            </Field>
          </Step>
        )}

        {step === 2 && (
          <Step title={t("onb_about_title")} subtitle={t("onb_about_subtitle")}>
            <Field label={t("onb_gender_label")}>
              <Segmented
                value={form.gender || "male"}
                onChange={(v) => update("gender", v)}
                options={[
                  { value: "male", label: t("onb_gender_male") },
                  { value: "female", label: t("onb_gender_female") },
                ]}
              />
            </Field>
            <Field label={t("onb_age_label")}>
              <Input
                value={form.age}
                onChange={(e) => update("age", e.target.value.replace(/\D/g, ""))}
                placeholder={t("onb_age_placeholder")}
                inputMode="numeric"
              />
            </Field>
          </Step>
        )}

        {step === 3 && (
          <Step title={t("onb_city_title")} subtitle={t("onb_city_subtitle")}>
            <Field label={t("onb_city_label")}>
              <Input value={form.city} onChange={(e) => update("city", e.target.value)} placeholder={t("onb_city_placeholder")} />
            </Field>
          </Step>
        )}

        {step === 4 && (
          <Step title={t("onb_finance_title")}>
            <Field label={t("onb_currency_label")}>
              <div className="flex flex-col gap-2">
                {CURRENCIES.map((c) => (
                  <button
                    key={c.value}
                    onClick={() => update("currency", c.value)}
                    className={`rounded-xl border px-4 py-3 text-left text-[15px] font-medium ${
                      form.currency === c.value
                        ? "border-[var(--ora-accent)] text-[var(--ora-accent)]"
                        : "border-[var(--ora-border)] text-[var(--ora-text)]"
                    }`}
                  >
                    {c.label}
                  </button>
                ))}
              </div>
            </Field>

            <label className="mt-4 flex items-start gap-2 text-sm text-[var(--ora-text-secondary)]">
              <input
                type="checkbox"
                checked={form.acceptTerms}
                onChange={(e) => update("acceptTerms", e.target.checked)}
                className="mt-0.5"
              />
              <span>{t("onb_terms")}</span>
            </label>
          </Step>
        )}
      </div>

      <Button
        disabled={!canProceed || submitting}
        onClick={() => (step < 4 ? setStep((s) => s + 1) : handleSubmit())}
      >
        {step < 4 ? `${t("onb_next")} →` : t("onb_create_account")}
      </Button>
    </div>
  );
}

function Step({ title, subtitle, children }: { title: string; subtitle?: string; children: React.ReactNode }) {
  return (
    <div className="rounded-2xl border border-[var(--ora-border)] bg-[var(--ora-card)] p-5">
      <h2 className="text-xl font-bold">{title}</h2>
      {subtitle && <p className="mt-1 text-sm text-[var(--ora-text-secondary)]">{subtitle}</p>}
      <div className="mt-5 flex flex-col gap-4">{children}</div>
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

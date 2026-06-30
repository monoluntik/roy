"use client";

import { useApp } from "../../lib/AppContext";
import type { ActiveProfile, UserProfile } from "../../types";
import { LanguageSwitcher } from "../LanguageSwitcher";
import { Card } from "../ui/Card";

export function ChooseProfileTypeScreen({ onChoose }: { onChoose: (profile: ActiveProfile) => void }) {
  const { t, api, setUser } = useApp();

  async function choose(profile: ActiveProfile) {
    const updated = await api<UserProfile>("/api/users/me", {
      method: "PATCH",
      body: JSON.stringify({ activeProfile: profile }),
    });
    setUser(updated);
    onChoose(profile);
  }

  return (
    <div className="flex min-h-screen flex-col gap-6 p-6">
      <div className="flex justify-center pt-2">
        <LanguageSwitcher />
      </div>

      <h1 className="text-center text-2xl font-bold">{t("choose_profile_title")}</h1>

      <div className="flex flex-col gap-3">
        <Card onClick={() => choose("consumer")} className="cursor-pointer">
          <p className="text-lg font-semibold">🎬 {t("choose_profile_consumer")}</p>
          <p className="mt-1 text-sm text-[var(--ora-text-secondary)]">{t("choose_profile_consumer_desc")}</p>
        </Card>

        <Card onClick={() => choose("advertiser")} className="cursor-pointer">
          <p className="text-lg font-semibold">📢 {t("choose_profile_advertiser")}</p>
          <p className="mt-1 text-sm text-[var(--ora-text-secondary)]">{t("choose_profile_advertiser_desc")}</p>
        </Card>
      </div>
    </div>
  );
}

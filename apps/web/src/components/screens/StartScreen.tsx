"use client";

import { useApp } from "../../lib/AppContext";
import { LanguageSwitcher } from "../LanguageSwitcher";
import { Button } from "../ui/Button";

export function StartScreen({ onStart }: { onStart: () => void }) {
  const { t } = useApp();

  return (
    <div
      className="flex min-h-screen flex-col justify-between p-6"
      style={{ background: "linear-gradient(160deg, #e9d9ff, #d6e6ff 50%, #ffe3ec)" }}
    >
      <div className="flex justify-center pt-2">
        <LanguageSwitcher />
      </div>

      <div className="flex flex-col items-center gap-4 text-center">
        <p className="text-xs font-semibold tracking-[0.2em] text-black/50">{t("start_kicker")}</p>
        <h1 className="text-6xl font-black tracking-tight text-black">{t("start_title")}</h1>
        <p className="text-lg font-semibold text-black/80">{t("start_subtitle")}</p>
        <p className="max-w-xs text-sm text-black/50">{t("start_hint")}</p>

        <div className="mt-6 flex w-full gap-3">
          <div className="flex-1 rounded-2xl bg-white/50 p-4 text-left backdrop-blur-sm">
            <p className="text-2xl font-bold text-black">25000+</p>
            <p className="text-xs text-black/50">{t("start_stat_tasks")}</p>
          </div>
          <div className="flex-1 rounded-2xl bg-white/50 p-4 text-left backdrop-blur-sm">
            <p className="text-2xl font-bold text-black">20000+</p>
            <p className="text-xs text-black/50">{t("start_stat_users")}</p>
          </div>
        </div>
      </div>

      <Button onClick={onStart} className="bg-black text-white">
        {t("start_cta")} →
      </Button>
    </div>
  );
}

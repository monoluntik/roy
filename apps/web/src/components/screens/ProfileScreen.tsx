"use client";

import { openTelegramLink } from "@telegram-apps/sdk-react";
import { useEffect, useState } from "react";
import { useApp } from "../../lib/AppContext";
import type {
  AccountType,
  ActiveProfile,
  BloggerAccount,
  BloggerPlatform,
  SocialAccount,
  SocialPlatform,
  ThemePreference,
  UserProfile,
} from "../../types";
import { LanguageSwitcher } from "../LanguageSwitcher";
import { Button } from "../ui/Button";
import { Card } from "../ui/Card";
import { Input } from "../ui/Input";
import { Segmented } from "../ui/Segmented";

const SOCIAL_PLATFORMS: { id: SocialPlatform; label: string; icon: string }[] = [
  { id: "threads", label: "Threads", icon: "@" },
  { id: "instagram", label: "Instagram", icon: "📷" },
  { id: "tiktok", label: "TikTok", icon: "🎵" },
  { id: "youtube_shorts", label: "YouTube Shorts", icon: "▶️" },
  { id: "likee", label: "Likee", icon: "❤️" },
];

const BLOGGER_PLATFORMS: { id: BloggerPlatform; label: string; icon: string }[] = [
  { id: "tiktok", label: "TikTok", icon: "🎵" },
  { id: "instagram", label: "Instagram", icon: "📷" },
  { id: "threads", label: "Threads", icon: "@" },
];

interface AccountsResponse {
  social: SocialAccount[];
  blogger: BloggerAccount[];
}

export function ProfileScreen({
  onReplayOnboarding,
  onProfileSwitch,
}: {
  onReplayOnboarding: () => void;
  onProfileSwitch: (next: ActiveProfile) => void;
}) {
  const { t, api, user, setUser } = useApp();
  const [accounts, setAccounts] = useState<AccountsResponse | null>(null);
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  useEffect(() => {
    if (user?.activeProfile === "consumer") api<AccountsResponse>("/api/accounts").then(setAccounts);
  }, [api, user?.activeProfile]);

  if (!user) return null;

  async function switchProfile() {
    const next = user!.activeProfile === "advertiser" ? "consumer" : "advertiser";
    const updated = await api<UserProfile>("/api/users/me", {
      method: "PATCH",
      body: JSON.stringify({ activeProfile: next }),
    });
    setUser(updated);
    onProfileSwitch(updated.activeProfile);
  }

  async function setAccountType(accountType: AccountType) {
    const updated = await api<UserProfile>("/api/users/me", {
      method: "PATCH",
      body: JSON.stringify({ accountType }),
    });
    setUser(updated);
  }

  async function setTheme(themePreference: ThemePreference) {
    const updated = await api<UserProfile>("/api/users/me", {
      method: "PATCH",
      body: JSON.stringify({ themePreference }),
    });
    setUser(updated);
  }

  async function connect(kind: "social" | "blogger", platform: string, handle: string) {
    await api("/api/accounts", { method: "POST", body: JSON.stringify({ kind, platform, handle }) });
    const refreshed = await api<AccountsResponse>("/api/accounts");
    setAccounts(refreshed);
  }

  async function handleDelete() {
    await api("/api/users/me", { method: "DELETE" });
    window.location.reload();
  }

  const isBlogger = user.accountType === "blogger";

  return (
    <div className="p-4 pb-24">
      <h1 className="mb-4 text-2xl font-bold">{t("profile_title")}</h1>

      <Card data-tour-id="profile-card" className="flex items-center gap-3">
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[var(--ora-bg)] text-xl">👤</div>
        <div>
          <p className="font-semibold">{user.displayName || user.firstName}</p>
          <p className="text-sm text-[var(--ora-text-secondary)]">{user.phone}</p>
        </div>
      </Card>

      <button
        onClick={switchProfile}
        className="mt-3 w-full rounded-2xl border border-[var(--ora-border)] bg-[var(--ora-card)] px-4 py-3.5 text-left text-[15px] font-medium"
      >
        {user.activeProfile === "advertiser" ? `🎬 ${t("profile_switch_to_consumer")}` : `📢 ${t("profile_switch_to_advertiser")}`}
      </button>

      {user.activeProfile === "consumer" && (
        <>
          <div className="mt-3" data-tour-id="account-type-toggle">
            <Segmented
              value={user.accountType}
              onChange={setAccountType}
              options={[
                { value: "user", label: t("account_type_user") },
                { value: "blogger", label: t("account_type_blogger") },
              ]}
            />
          </div>

          <div className="mt-3 rounded-xl border-l-4 border-[var(--ora-accent)] bg-[var(--ora-accent)]/10 p-3 text-sm">
            {isBlogger ? t("account_type_blogger_desc") : t("account_type_user_desc")}
          </div>
        </>
      )}

      {user.activeProfile === "consumer" && !isBlogger && (
        <section className="mt-5">
          <h2 className="font-semibold">{t("social_title")}</h2>
          <p className="mb-2 text-sm text-[var(--ora-text-secondary)]">{t("social_subtitle")}</p>
          <div className="flex flex-col gap-2">
            {SOCIAL_PLATFORMS.map((p) => (
              <AccountRow
                key={p.id}
                icon={p.icon}
                label={p.label}
                handle={accounts?.social.find((a) => a.platform === p.id)?.handle ?? null}
                connectLabel={t("account_connect")}
                placeholder={t("account_handle_placeholder")}
                onConnect={(handle) => connect("social", p.id, handle)}
              />
            ))}
          </div>
        </section>
      )}

      {user.activeProfile === "consumer" && isBlogger && (
        <section className="mt-5">
          <h2 className="font-semibold">{t("blogger_accounts_title")}</h2>
          <p className="mb-2 text-sm text-[var(--ora-text-secondary)]">{t("blogger_accounts_subtitle")}</p>
          <div className="flex flex-col gap-2">
            {BLOGGER_PLATFORMS.map((p) => (
              <AccountRow
                key={p.id}
                icon={p.icon}
                label={p.label}
                handle={accounts?.blogger.find((a) => a.platform === p.id)?.handle ?? null}
                connectLabel={t("account_add")}
                placeholder={t("account_handle_placeholder")}
                onConnect={(handle) => connect("blogger", p.id, handle)}
              />
            ))}
          </div>
        </section>
      )}

      <section className="mt-6">
        <h2 className="mb-2 font-semibold">{t("settings_title")}</h2>

        <Card data-tour-id="settings-section" className="flex flex-col gap-4">
          <div>
            <p className="mb-1.5 text-xs font-medium text-[var(--ora-text-secondary)]">{t("settings_theme")}</p>
            <Segmented
              value={user.themePreference}
              onChange={setTheme}
              options={[
                { value: "auto", label: t("theme_auto") },
                { value: "light", label: t("theme_light") },
                { value: "dark", label: t("theme_dark") },
              ]}
            />
          </div>

          <div>
            <p className="mb-1.5 text-xs font-medium text-[var(--ora-text-secondary)]">{t("settings_language")}</p>
            <LanguageSwitcher />
          </div>
        </Card>

        {user.activeProfile === "consumer" && (
          <button
            onClick={onReplayOnboarding}
            className="mt-2 w-full rounded-2xl border border-dashed border-[var(--ora-border)] px-4 py-3.5 text-left text-[15px]"
          >
            ✨ {t("settings_replay_onboarding")}
          </button>
        )}

        <button
          onClick={() => {
            const url = process.env.NEXT_PUBLIC_SUPPORT_URL;
            if (!url) return;
            try {
              openTelegramLink(url);
            } catch {
              window.open(url, "_blank");
            }
          }}
          className="mt-2 w-full rounded-2xl border border-[var(--ora-border)] bg-[var(--ora-card)] px-4 py-3.5 text-left text-[15px]"
        >
          🛟 {t("settings_support")}
        </button>

        {!confirmingDelete ? (
          <Button variant="danger" className="mt-2" onClick={() => setConfirmingDelete(true)}>
            🗑 {t("settings_delete_profile")}
          </Button>
        ) : (
          <Card className="mt-2 border-[var(--ora-danger)]/40">
            <p className="font-semibold text-[var(--ora-danger)]">{t("delete_confirm_title")}</p>
            <p className="mt-1 text-sm text-[var(--ora-text-secondary)]">{t("delete_confirm_text")}</p>
            <div className="mt-3 flex gap-2">
              <Button variant="secondary" onClick={() => setConfirmingDelete(false)}>
                {t("delete_cancel_button")}
              </Button>
              <Button variant="danger" onClick={handleDelete}>
                {t("delete_confirm_button")}
              </Button>
            </div>
          </Card>
        )}
      </section>
    </div>
  );
}

function AccountRow({
  icon,
  label,
  handle,
  connectLabel,
  placeholder,
  onConnect,
}: {
  icon: string;
  label: string;
  handle: string | null;
  connectLabel: string;
  placeholder: string;
  onConnect: (handle: string) => Promise<void>;
}) {
  const [editing, setEditing] = useState(false);
  const [value, setValue] = useState("");

  if (editing) {
    return (
      <Card className="flex items-center gap-2">
        <Input
          autoFocus
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder={placeholder}
          className="flex-1"
        />
        <button
          onClick={async () => {
            if (!value.trim()) return;
            await onConnect(value.trim());
            setEditing(false);
            setValue("");
          }}
          className="rounded-xl bg-[var(--ora-accent)] px-3 py-3 text-white"
        >
          ✓
        </button>
      </Card>
    );
  }

  return (
    <Card className="flex items-center justify-between">
      <div className="flex items-center gap-3">
        <span className="text-lg">{icon}</span>
        <div>
          <p className="font-medium">{label}</p>
          <p className="text-xs text-[var(--ora-text-secondary)]">{handle ?? placeholder}</p>
        </div>
      </div>
      {!handle && (
        <button onClick={() => setEditing(true)} className="text-xl text-[var(--ora-accent)]">
          +
        </button>
      )}
      {handle && <span className="text-xs font-medium text-[var(--ora-success)]">✓</span>}
    </Card>
  );
}

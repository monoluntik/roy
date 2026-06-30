"use client";

import { useEffect, useState } from "react";
import { useApp } from "../lib/AppContext";
import type { ActiveProfile } from "../types";
import { BottomNav, type NavTab } from "./BottomNav";
import { AdminShell } from "./screens/AdminShell";
import { AdvertiserDashboard } from "./screens/AdvertiserDashboard";
import { LeaderboardScreen } from "./screens/LeaderboardScreen";
import { ProfileScreen } from "./screens/ProfileScreen";
import { TasksScreen } from "./screens/TasksScreen";
import { WalletScreen } from "./screens/WalletScreen";
import { TourOverlay, type TourStep } from "./TourOverlay";

type Tab = "tasks" | "wallet" | "dashboard" | "leaderboard" | "profile" | "admin";

const CONSUMER_TOUR: (TourStep & { tab: Tab })[] = [
  { tab: "tasks", titleKey: "tour_welcome_title", textKey: "tour_welcome_text" },
  { tab: "tasks", titleKey: "tour_tasks_title", textKey: "tour_tasks_text" },
  { tab: "tasks", titleKey: "tour_task_card_title", textKey: "tour_task_card_text", highlightId: "first-task-card" },
  { tab: "tasks", titleKey: "tour_task_page_title", textKey: "tour_task_page_text" },
  { tab: "tasks", titleKey: "tour_book_title", textKey: "tour_book_text" },
  { tab: "tasks", titleKey: "tour_booked_title", textKey: "tour_booked_text" },
  { tab: "tasks", titleKey: "tour_wallet_title", textKey: "tour_wallet_text", highlightId: "nav-wallet" },
  { tab: "wallet", titleKey: "tour_balance_title", textKey: "tour_balance_text", highlightId: "wallet-balance" },
  { tab: "wallet", titleKey: "tour_profile_title", textKey: "tour_profile_text", highlightId: "nav-profile" },
  { tab: "profile", titleKey: "tour_profile_card_title", textKey: "tour_profile_card_text", highlightId: "profile-card" },
  {
    tab: "profile",
    titleKey: "tour_account_type_title",
    textKey: "tour_account_type_text",
    highlightId: "account-type-toggle",
  },
  { tab: "profile", titleKey: "tour_settings_title", textKey: "tour_settings_text", highlightId: "settings-section" },
  { tab: "profile", titleKey: "tour_final_title", textKey: "tour_final_text" },
];

export function MainShell({
  onProfileSwitch,
  initialTab,
  initialAdminParam,
  autoStartTour,
}: {
  onProfileSwitch: (next: ActiveProfile) => void;
  initialTab?: Tab;
  initialAdminParam?: string;
  autoStartTour?: boolean;
}) {
  const { t, user } = useApp();
  const [tab, setTab] = useState<Tab>(initialTab ?? (user?.activeProfile === "advertiser" ? "dashboard" : "tasks"));
  const [tourIndex, setTourIndex] = useState<number | null>(autoStartTour ? 0 : null);

  useEffect(() => {
    if (initialTab) setTab(initialTab);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialTab]);

  useEffect(() => {
    if (tourIndex !== null) setTab(CONSUMER_TOUR[tourIndex].tab);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tourIndex]);

  if (!user) return null;

  const isStaff = user.role !== "none";
  const tabs: NavTab<Tab>[] =
    user.activeProfile === "advertiser"
      ? [
          { id: "dashboard", label: t("adv_nav_dashboard"), icon: "📢" },
          { id: "leaderboard", label: t("nav_leaderboard"), icon: "🏆" },
          { id: "profile", label: t("nav_profile"), icon: "👤" },
        ]
      : [
          { id: "tasks", label: t("nav_tasks"), icon: "💼" },
          { id: "wallet", label: t("nav_wallet"), icon: "👛" },
          { id: "leaderboard", label: t("nav_leaderboard"), icon: "🏆" },
          { id: "profile", label: t("nav_profile"), icon: "👤" },
        ];

  if (isStaff) tabs.push({ id: "admin", label: t("nav_admin"), icon: "🛠" });

  function handleProfileSwitch(next: ActiveProfile) {
    setTab(next === "advertiser" ? "dashboard" : "tasks");
    onProfileSwitch(next);
  }

  return (
    <div>
      {tab === "tasks" && <TasksScreen />}
      {tab === "wallet" && <WalletScreen />}
      {tab === "dashboard" && <AdvertiserDashboard />}
      {tab === "leaderboard" && <LeaderboardScreen />}
      {tab === "profile" && (
        <ProfileScreen onReplayOnboarding={() => setTourIndex(0)} onProfileSwitch={handleProfileSwitch} />
      )}
      {tab === "admin" && <AdminShell initialParam={initialAdminParam} />}
      <BottomNav tabs={tabs} active={tab} onChange={setTab} />

      {tourIndex !== null && (
        <TourOverlay
          steps={CONSUMER_TOUR}
          index={tourIndex}
          onSkip={() => setTourIndex(null)}
          onNext={() => (tourIndex + 1 >= CONSUMER_TOUR.length ? setTourIndex(null) : setTourIndex(tourIndex + 1))}
        />
      )}
    </div>
  );
}

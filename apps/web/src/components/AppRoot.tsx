"use client";

import { useEffect, useState } from "react";
import { useApp } from "../lib/AppContext";
import type { ActiveProfile } from "../types";
import { MainShell } from "./MainShell";
import { AdvertiserOnboarding } from "./screens/AdvertiserOnboarding";
import { ChooseProfileTypeScreen } from "./screens/ChooseProfileTypeScreen";
import { OnboardingWizard } from "./screens/OnboardingWizard";
import { StartScreen } from "./screens/StartScreen";
import { Spinner } from "./ui/Spinner";

type Phase =
  | "loading"
  | "unavailable"
  | "start"
  | "choose-profile-type"
  | "onboarding-consumer"
  | "onboarding-advertiser"
  | "main";

const ADMIN_PARAM_PREFIXES = ["mtask_", "msub_", "wd_"];

export function AppRoot() {
  const { user, refreshUser, advertiserProfile, refreshAdvertiserProfile, startParam } = useApp();
  const [phase, setPhase] = useState<Phase>("loading");
  const [autoStartTour, setAutoStartTour] = useState(false);

  const isAdminDeepLink = !!startParam && ADMIN_PARAM_PREFIXES.some((p) => startParam.startsWith(p));

  useEffect(() => {
    let cancelled = false;

    (async () => {
      const profile = await refreshUser();
      if (cancelled) return;
      if (!profile) {
        setPhase("unavailable");
        return;
      }

      if (isAdminDeepLink && profile.role !== "none") {
        setPhase("main");
        return;
      }

      const adv = await refreshAdvertiserProfile();
      if (cancelled) return;

      decidePhase(profile.activeProfile, profile.onboardingCompletedAt, adv);
    })();

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function decidePhase(
    activeProfile: ActiveProfile,
    consumerOnboardedAt: string | null,
    adv: { onboardingCompletedAt: string | null } | null,
  ) {
    const advertiserOnboardedAt = adv?.onboardingCompletedAt ?? null;
    const isFreshSignup = !consumerOnboardedAt && adv === null;
    const needsConsumerOnboarding = activeProfile === "consumer" && !consumerOnboardedAt;
    const needsAdvertiserOnboarding = activeProfile === "advertiser" && !advertiserOnboardedAt;

    if (isFreshSignup) {
      setPhase("start");
    } else if (needsConsumerOnboarding) {
      setPhase("onboarding-consumer");
    } else if (needsAdvertiserOnboarding) {
      setPhase("onboarding-advertiser");
    } else {
      setPhase("main");
    }
  }

  async function handleProfileSwitch(next: ActiveProfile) {
    if (next === "advertiser") {
      const adv = await refreshAdvertiserProfile();
      if (!adv?.onboardingCompletedAt) {
        setPhase("onboarding-advertiser");
        return;
      }
    } else if (!user?.onboardingCompletedAt) {
      setPhase("onboarding-consumer");
      return;
    }
    setPhase("main");
  }

  if (phase === "loading") return <Spinner />;

  if (phase === "unavailable") {
    return (
      <div className="flex min-h-screen items-center justify-center p-6 text-center text-sm text-[var(--ora-text-secondary)]">
        Откройте это приложение через Telegram-бота ØRA.
      </div>
    );
  }

  if (phase === "start") {
    return <StartScreen onStart={() => setPhase("choose-profile-type")} />;
  }

  if (phase === "choose-profile-type") {
    return (
      <ChooseProfileTypeScreen
        onChoose={(profile) => setPhase(profile === "advertiser" ? "onboarding-advertiser" : "onboarding-consumer")}
      />
    );
  }

  if (phase === "onboarding-consumer") {
    return (
      <OnboardingWizard
        onComplete={() => {
          setAutoStartTour(true);
          setPhase("main");
        }}
      />
    );
  }

  if (phase === "onboarding-advertiser") {
    return <AdvertiserOnboarding onComplete={() => setPhase("main")} />;
  }

  if (!user) return <Spinner />;

  return (
    <MainShell
      onProfileSwitch={handleProfileSwitch}
      initialTab={isAdminDeepLink ? "admin" : undefined}
      initialAdminParam={isAdminDeepLink ? startParam : undefined}
      autoStartTour={autoStartTour}
    />
  );
}

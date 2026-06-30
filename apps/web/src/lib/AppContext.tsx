"use client";

import { createContext, useCallback, useContext, useState, type ReactNode } from "react";
import { useApi } from "../hooks/useApi";
import { useTelegram } from "../hooks/useTelegram";
import { format, getDict, type Lang } from "./i18n";
import type { AdvertiserProfile, UserProfile } from "../types";

interface AppContextValue {
  user: UserProfile | null;
  setUser: (user: UserProfile) => void;
  refreshUser: () => Promise<UserProfile | null>;
  advertiserProfile: AdvertiserProfile | null;
  setAdvertiserProfile: (profile: AdvertiserProfile | null) => void;
  refreshAdvertiserProfile: () => Promise<AdvertiserProfile | null>;
  startParam: string | undefined;
  lang: Lang;
  t: (key: keyof ReturnType<typeof getDict>, vars?: Record<string, string | number>) => string;
  isDark: boolean;
  api: ReturnType<typeof useApi>;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [advertiserProfile, setAdvertiserProfile] = useState<AdvertiserProfile | null>(null);
  const { isDark, startParam } = useTelegram();
  const api = useApi();

  const refreshUser = useCallback(async () => {
    try {
      const profile = await api<UserProfile>("/api/users/me");
      setUser(profile);
      return profile;
    } catch {
      return null;
    }
  }, [api]);

  const refreshAdvertiserProfile = useCallback(async () => {
    try {
      const profile = await api<AdvertiserProfile | null>("/api/advertiser/profile");
      setAdvertiserProfile(profile);
      return profile;
    } catch {
      return null;
    }
  }, [api]);

  const lang = (user?.languageCode as Lang) ?? "ru";
  const dict = getDict(lang);

  const t = useCallback(
    (key: keyof typeof dict, vars?: Record<string, string | number>) => {
      const template = dict[key];
      return vars ? format(template, vars) : template;
    },
    [dict],
  );

  const effectiveDark = user?.themePreference === "dark" ? true : user?.themePreference === "light" ? false : isDark;

  return (
    <AppContext.Provider
      value={{
        user,
        setUser,
        refreshUser,
        advertiserProfile,
        setAdvertiserProfile,
        refreshAdvertiserProfile,
        startParam,
        lang,
        t,
        isDark: effectiveDark,
        api,
      }}
    >
      <div data-theme={effectiveDark ? "dark" : "light"} style={{ minHeight: "100vh", background: "var(--ora-bg)" }}>
        {children}
      </div>
    </AppContext.Provider>
  );
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
}

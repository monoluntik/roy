"use client";

import {
  expandViewport,
  init,
  isThemeParamsDark,
  miniAppReady,
  mountMiniAppSync,
  mountThemeParamsSync,
  mountViewport,
  useRawInitData,
} from "@telegram-apps/sdk-react";
import { useEffect, useState } from "react";

let initialized = false;

export function useTelegram() {
  const [ready, setReady] = useState(false);
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    if (initialized) {
      setReady(true);
      return;
    }
    initialized = true;

    try {
      init();
      mountMiniAppSync();
      mountThemeParamsSync();
      void mountViewport();
      miniAppReady();
      expandViewport();
      setIsDark(isThemeParamsDark());
    } catch {
      // Not running inside Telegram (e.g. plain browser during local dev) — ignore.
    }

    setReady(true);
  }, []);

  let rawInitData: string | undefined;
  try {
    rawInitData = useRawInitData();
  } catch {
    rawInitData = undefined;
  }

  const startParam = rawInitData ? (new URLSearchParams(rawInitData).get("start_param") ?? undefined) : undefined;

  return { ready, isDark, rawInitData, startParam };
}

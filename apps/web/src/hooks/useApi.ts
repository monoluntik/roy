"use client";

import { useCallback } from "react";
import { useTelegram } from "./useTelegram";

export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
  ) {
    super(message);
  }
}

export function useApi() {
  const { rawInitData } = useTelegram();

  return useCallback(
    async <T>(path: string, init?: RequestInit): Promise<T> => {
      const isFormData = init?.body instanceof FormData;

      const res = await fetch(path, {
        ...init,
        headers: {
          ...(init?.body && !isFormData ? { "Content-Type": "application/json" } : {}),
          ...(rawInitData ? { Authorization: `tma ${rawInitData}` } : {}),
          ...init?.headers,
        },
      });

      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new ApiError(body.error ?? res.statusText, res.status);
      }

      if (res.status === 204) return undefined as T;

      return res.json() as Promise<T>;
    },
    [rawInitData],
  );
}

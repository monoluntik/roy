import type { Currency } from "../types";

const SYMBOLS: Record<Currency, string> = { KZT: "₸", RUB: "₽", UZS: "сум" };

export function formatMoney(amount: number, currency: Currency): string {
  return `${amount}${SYMBOLS[currency]}`;
}

export function daysLeft(expiresAt: string | null): number | null {
  if (!expiresAt) return null;
  const diffMs = new Date(expiresAt).getTime() - Date.now();
  return Math.max(0, Math.ceil(diffMs / (1000 * 60 * 60 * 24)));
}

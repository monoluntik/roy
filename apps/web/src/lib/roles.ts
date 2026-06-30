export type StaffRole = "none" | "admin" | "superadmin" | "moderator" | "cashier";

export function getSuperAdminIds(): bigint[] {
  return (process.env.SUPERADMIN_IDS ?? "")
    .split(",")
    .map((id) => id.trim())
    .filter(Boolean)
    .map((id) => BigInt(id));
}

export function isSuperAdminTelegramId(telegramId: bigint): boolean {
  return getSuperAdminIds().includes(telegramId);
}

export function hasAnyRole(role: string, allowed: StaffRole[]): boolean {
  return (allowed as string[]).includes(role);
}

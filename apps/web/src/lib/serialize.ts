import type { advertiserProfiles } from "@ora/db";
import type { AuthedUser } from "./auth";
import type { AdvertiserProfile, UserProfile } from "../types";

export function serializeUser(user: AuthedUser): UserProfile {
  return {
    id: user.id,
    telegramId: user.telegramId.toString(),
    username: user.username,
    firstName: user.firstName,
    lastName: user.lastName,
    languageCode: user.languageCode,
    displayName: user.displayName,
    phone: user.phone,
    gender: user.gender as UserProfile["gender"],
    age: user.age,
    city: user.city,
    currency: user.currency as UserProfile["currency"],
    accountType: user.accountType as UserProfile["accountType"],
    themePreference: user.themePreference as UserProfile["themePreference"],
    activeProfile: user.activeProfile as UserProfile["activeProfile"],
    role: user.role as UserProfile["role"],
    balance: user.balance,
    oraCoins: user.oraCoins,
    acceptedTermsAt: user.acceptedTermsAt?.toISOString() ?? null,
    onboardingCompletedAt: user.onboardingCompletedAt?.toISOString() ?? null,
  };
}

export function serializeAdvertiserProfile(profile: typeof advertiserProfiles.$inferSelect): AdvertiserProfile {
  return {
    companyName: profile.companyName,
    contactName: profile.contactName,
    contactPhone: profile.contactPhone,
    currency: profile.currency as AdvertiserProfile["currency"],
    balance: profile.balance,
    onboardingCompletedAt: profile.onboardingCompletedAt?.toISOString() ?? null,
  };
}

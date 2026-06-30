export type AccountType = "user" | "blogger";
export type Gender = "male" | "female";
export type Currency = "KZT" | "RUB" | "UZS";
export type ThemePreference = "auto" | "light" | "dark";
export type ActiveProfile = "consumer" | "advertiser";
export type StaffRole = "none" | "admin" | "superadmin" | "moderator" | "cashier";

export interface UserProfile {
  id: number;
  telegramId: string;
  username: string | null;
  firstName: string | null;
  lastName: string | null;
  languageCode: string;
  displayName: string | null;
  phone: string | null;
  gender: Gender | null;
  age: number | null;
  city: string | null;
  currency: Currency;
  accountType: AccountType;
  themePreference: ThemePreference;
  activeProfile: ActiveProfile;
  role: StaffRole;
  balance: number;
  oraCoins: number;
  acceptedTermsAt: string | null;
  onboardingCompletedAt: string | null;
}

export interface AdvertiserProfile {
  companyName: string | null;
  contactName: string | null;
  contactPhone: string | null;
  currency: Currency;
  balance: number;
  onboardingCompletedAt: string | null;
}

export type SocialPlatform = "instagram" | "tiktok" | "threads" | "youtube_shorts" | "likee";
export type BloggerPlatform = "tiktok" | "instagram" | "threads";

export interface SocialAccount {
  id: number;
  platform: SocialPlatform;
  handle: string | null;
  connected: boolean;
}

export interface BloggerAccount {
  id: number;
  platform: BloggerPlatform;
  handle: string | null;
}

export interface Task {
  id: number;
  title: string;
  platform: string;
  priceAmount: number;
  currency: Currency;
  slotsTotal: number;
  slotsBooked: number;
  expiresAt: string | null;
  mySubmissionStatus: SubmissionStatus | null;
}

export interface TaskDetail extends Task {
  description: string;
  requirements: string | null;
  mySubmissionId: number | null;
  mySubmissionLink: string | null;
  mySubmissionComment: string | null;
}

export type SubmissionStatus = "active" | "needs_revision" | "approved" | "rejected";

export interface Submission {
  id: number;
  task: {
    id: number;
    title: string;
    platform: string;
    priceAmount: number;
    currency: Currency;
  };
  status: SubmissionStatus;
  submissionLink: string | null;
  reviewComment: string | null;
  bookedAt: string;
  submittedAt: string | null;
}

export interface SubmissionForModeration extends Submission {
  user: { id: number; displayName: string | null; username: string | null };
}

export type TaskStatus = "pending_review" | "active" | "needs_revision" | "rejected" | "archived";

export interface AdvertiserTask {
  id: number;
  title: string;
  platform: string;
  priceAmount: number;
  currency: Currency;
  slotsTotal: number;
  slotsBooked: number;
  status: TaskStatus;
  moderatorComment: string | null;
  expiresAt: string | null;
  createdAt: string;
}

export interface TaskForModeration extends AdvertiserTask {
  description: string;
  requirements: string | null;
  audience: "user" | "blogger" | "all";
  advertiser: { companyName: string | null; contactName: string | null };
}

export interface AdvertiserTaskDetail extends AdvertiserTask {
  description: string;
  requirements: string | null;
}

export type TopupStatus = "awaiting_proof" | "pending_review" | "confirmed" | "rejected";

export interface Topup {
  id: number;
  amount: number;
  currency: Currency;
  proofFileUrl: string | null;
  status: TopupStatus;
  createdAt: string;
}

export type WalletTransactionType = "credit" | "withdrawal";
export type WalletTransactionStatus = "pending" | "completed" | "rejected";

export interface WalletTransaction {
  id: number;
  type: WalletTransactionType;
  amount: number;
  currency: Currency;
  status: WalletTransactionStatus;
  description: string | null;
  requisites: string | null;
  receiptFileUrl: string | null;
  rejectionReason: string | null;
  createdAt: string;
}

export interface WithdrawalForCashier extends WalletTransaction {
  user: { id: number; displayName: string | null; username: string | null };
}

export interface WalletSummary {
  balance: number;
  oraCoins: number;
  currency: Currency;
  transactions: WalletTransaction[];
}

export interface ReferralsSummary {
  referredCount: number;
  shareLink: string;
}

export interface LeaderboardEntry {
  displayName: string | null;
  username: string | null;
  completedTasks: number;
  totalPaid: number;
  currency: Currency;
}

import {
  bigint,
  boolean,
  integer,
  pgTable,
  serial,
  text,
  timestamp,
  unique,
  varchar,
} from "drizzle-orm/pg-core";

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  telegramId: bigint("telegram_id", { mode: "bigint" }).notNull().unique(),
  username: varchar("username", { length: 255 }),
  firstName: varchar("first_name", { length: 255 }),
  lastName: varchar("last_name", { length: 255 }),
  languageCode: varchar("language_code", { length: 2 }).notNull().default("ru"),

  // Onboarding wizard fields
  displayName: varchar("display_name", { length: 255 }),
  phone: varchar("phone", { length: 32 }),
  gender: varchar("gender", { length: 10 }),
  age: integer("age"),
  city: varchar("city", { length: 255 }),
  currency: varchar("currency", { length: 3 }).notNull().default("KZT"),
  acceptedTermsAt: timestamp("accepted_terms_at", { withTimezone: true }),
  onboardingCompletedAt: timestamp("onboarding_completed_at", { withTimezone: true }),

  // Profile screen
  accountType: varchar("account_type", { length: 10 }).notNull().default("user"), // 'user' | 'blogger'
  themePreference: varchar("theme_preference", { length: 10 }).notNull().default("auto"), // 'auto' | 'light' | 'dark'

  // Which top-level profile is currently active in the mini app
  activeProfile: varchar("active_profile", { length: 15 }).notNull().default("consumer"), // 'consumer' | 'advertiser'

  // Staff role (platform-side access, separate from the consumer/advertiser profile)
  role: varchar("role", { length: 20 }).notNull().default("none"), // 'none' | 'admin' | 'superadmin' | 'moderator' | 'cashier'
  roleGrantedByTelegramId: bigint("role_granted_by_telegram_id", { mode: "bigint" }),
  roleGrantedAt: timestamp("role_granted_at", { withTimezone: true }),

  // Wallet (consumer/blogger earnings — separate from advertiser_profiles.balance)
  balance: integer("balance").notNull().default(0),
  oraCoins: integer("ora_coins").notNull().default(0),

  // Referral captured from the bot's /start payload (ref_<telegramId>), consumed once the
  // mini app registers the referral via the "Open app" button's ?ref= query param.
  pendingReferrerTelegramId: bigint("pending_referrer_telegram_id", { mode: "bigint" }),

  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const advertiserProfiles = pgTable("advertiser_profiles", {
  id: serial("id").primaryKey(),
  userId: integer("user_id")
    .notNull()
    .unique()
    .references(() => users.id, { onDelete: "cascade" }),
  companyName: varchar("company_name", { length: 255 }),
  contactName: varchar("contact_name", { length: 255 }),
  contactPhone: varchar("contact_phone", { length: 32 }),
  currency: varchar("currency", { length: 3 }).notNull().default("KZT"),
  balance: integer("balance").notNull().default(0),
  onboardingCompletedAt: timestamp("onboarding_completed_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const topups = pgTable("topups", {
  id: serial("id").primaryKey(),
  advertiserId: integer("advertiser_id")
    .notNull()
    .references(() => advertiserProfiles.id, { onDelete: "cascade" }),
  amount: integer("amount").notNull(),
  currency: varchar("currency", { length: 3 }).notNull(),
  proofFileUrl: text("proof_file_url"),
  status: varchar("status", { length: 20 }).notNull().default("awaiting_proof"), // 'awaiting_proof' | 'pending_review' | 'confirmed' | 'rejected'
  confirmedByTelegramId: bigint("confirmed_by_telegram_id", { mode: "bigint" }),
  confirmedAt: timestamp("confirmed_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const socialAccounts = pgTable(
  "social_accounts",
  {
    id: serial("id").primaryKey(),
    userId: integer("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    platform: varchar("platform", { length: 20 }).notNull(), // instagram | tiktok | threads | youtube_shorts | likee
    handle: varchar("handle", { length: 255 }),
    connected: boolean("connected").notNull().default(false),
    connectedAt: timestamp("connected_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [unique().on(table.userId, table.platform)],
);

export const bloggerAccounts = pgTable(
  "blogger_accounts",
  {
    id: serial("id").primaryKey(),
    userId: integer("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    platform: varchar("platform", { length: 20 }).notNull(), // tiktok | instagram | threads
    handle: varchar("handle", { length: 255 }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [unique().on(table.userId, table.platform)],
);

export const tasks = pgTable("tasks", {
  id: serial("id").primaryKey(),
  advertiserId: integer("advertiser_id").references(() => advertiserProfiles.id, { onDelete: "cascade" }),
  title: varchar("title", { length: 500 }).notNull(),
  description: text("description").notNull(),
  requirements: text("requirements"),
  platform: varchar("platform", { length: 20 }).notNull(),
  priceAmount: integer("price_amount").notNull(),
  currency: varchar("currency", { length: 3 }).notNull().default("KZT"),
  slotsTotal: integer("slots_total").notNull(),
  slotsBooked: integer("slots_booked").notNull().default(0),
  audience: varchar("audience", { length: 10 }).notNull().default("all"), // 'user' | 'blogger' | 'all'
  // 'pending_review' | 'active' | 'needs_revision' | 'rejected' | 'archived'
  status: varchar("status", { length: 20 }).notNull().default("active"),
  moderatorComment: text("moderator_comment"),
  moderatedByTelegramId: bigint("moderated_by_telegram_id", { mode: "bigint" }),
  moderatedAt: timestamp("moderated_at", { withTimezone: true }),
  expiresAt: timestamp("expires_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const taskSubmissions = pgTable(
  "task_submissions",
  {
    id: serial("id").primaryKey(),
    taskId: integer("task_id")
      .notNull()
      .references(() => tasks.id, { onDelete: "cascade" }),
    userId: integer("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    // 'active' (booked, not yet submitted/under review) | 'needs_revision' | 'approved' | 'rejected'
    status: varchar("status", { length: 20 }).notNull().default("active"),
    submissionLink: text("submission_link"),
    bookedAt: timestamp("booked_at", { withTimezone: true }).notNull().defaultNow(),
    submittedAt: timestamp("submitted_at", { withTimezone: true }),
    reviewedAt: timestamp("reviewed_at", { withTimezone: true }),
    reviewComment: text("review_comment"),
    moderatedByTelegramId: bigint("moderated_by_telegram_id", { mode: "bigint" }),
  },
  (table) => [unique().on(table.taskId, table.userId)],
);

export const walletTransactions = pgTable("wallet_transactions", {
  id: serial("id").primaryKey(),
  userId: integer("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  type: varchar("type", { length: 20 }).notNull(), // 'credit' | 'withdrawal'
  amount: integer("amount").notNull(),
  currency: varchar("currency", { length: 3 }).notNull(),
  status: varchar("status", { length: 20 }).notNull().default("completed"), // 'pending' | 'completed' | 'rejected'
  description: text("description"),
  requisites: text("requisites"), // payout details supplied by the user, for 'withdrawal' type
  receiptFileUrl: text("receipt_file_url"), // cashier-uploaded proof of payout
  rejectionReason: text("rejection_reason"),
  processedByTelegramId: bigint("processed_by_telegram_id", { mode: "bigint" }),
  processedAt: timestamp("processed_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const referrals = pgTable("referrals", {
  id: serial("id").primaryKey(),
  referrerUserId: integer("referrer_user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  referredUserId: integer("referred_user_id")
    .notNull()
    .unique()
    .references(() => users.id, { onDelete: "cascade" }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

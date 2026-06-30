CREATE TABLE "advertiser_profiles" (
	"id" serial PRIMARY KEY NOT NULL,
	"user_id" integer NOT NULL,
	"company_name" varchar(255),
	"contact_name" varchar(255),
	"contact_phone" varchar(32),
	"currency" varchar(3) DEFAULT 'KZT' NOT NULL,
	"balance" integer DEFAULT 0 NOT NULL,
	"onboarding_completed_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "advertiser_profiles_user_id_unique" UNIQUE("user_id")
);
--> statement-breakpoint
CREATE TABLE "topups" (
	"id" serial PRIMARY KEY NOT NULL,
	"advertiser_id" integer NOT NULL,
	"amount" integer NOT NULL,
	"currency" varchar(3) NOT NULL,
	"proof_file_url" text,
	"status" varchar(20) DEFAULT 'awaiting_proof' NOT NULL,
	"confirmed_by_telegram_id" bigint,
	"confirmed_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "task_submissions" ADD COLUMN "moderated_by_telegram_id" bigint;--> statement-breakpoint
ALTER TABLE "tasks" ADD COLUMN "advertiser_id" integer;--> statement-breakpoint
ALTER TABLE "tasks" ADD COLUMN "moderator_comment" text;--> statement-breakpoint
ALTER TABLE "tasks" ADD COLUMN "moderated_by_telegram_id" bigint;--> statement-breakpoint
ALTER TABLE "tasks" ADD COLUMN "moderated_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "active_profile" varchar(15) DEFAULT 'consumer' NOT NULL;--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "role" varchar(20) DEFAULT 'none' NOT NULL;--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "role_granted_by_telegram_id" bigint;--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "role_granted_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "wallet_transactions" ADD COLUMN "requisites" text;--> statement-breakpoint
ALTER TABLE "wallet_transactions" ADD COLUMN "receipt_file_url" text;--> statement-breakpoint
ALTER TABLE "wallet_transactions" ADD COLUMN "rejection_reason" text;--> statement-breakpoint
ALTER TABLE "wallet_transactions" ADD COLUMN "processed_by_telegram_id" bigint;--> statement-breakpoint
ALTER TABLE "wallet_transactions" ADD COLUMN "processed_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "advertiser_profiles" ADD CONSTRAINT "advertiser_profiles_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "topups" ADD CONSTRAINT "topups_advertiser_id_advertiser_profiles_id_fk" FOREIGN KEY ("advertiser_id") REFERENCES "public"."advertiser_profiles"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "tasks" ADD CONSTRAINT "tasks_advertiser_id_advertiser_profiles_id_fk" FOREIGN KEY ("advertiser_id") REFERENCES "public"."advertiser_profiles"("id") ON DELETE cascade ON UPDATE no action;
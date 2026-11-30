-- People who asked to be told when a paid tier can be bought (/pricing).
-- Additive: a new table, nothing existing is touched.
CREATE TABLE "plan_waitlist" (
	"email" text NOT NULL,
	"tier" text NOT NULL,
	"locale" text,
	"source" text,
	"created_at" timestamp (3) DEFAULT now() NOT NULL,
	CONSTRAINT "plan_waitlist_email_tier_pk" PRIMARY KEY("email","tier")
);
--> statement-breakpoint
CREATE INDEX "plan_waitlist_tier_created_at_idx" ON "plan_waitlist" USING btree ("tier","created_at");
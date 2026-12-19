CREATE TABLE "law_drafts" (
	"id" text PRIMARY KEY NOT NULL,
	"kind" text DEFAULT 'proposal' NOT NULL,
	"owner_actor_id" text NOT NULL,
	"owner_name" text NOT NULL,
	"organization_id" text NOT NULL,
	"status" text DEFAULT 'submitted' NOT NULL,
	"target" text NOT NULL,
	"title" text NOT NULL,
	"body" text NOT NULL,
	"proposed_content" jsonb NOT NULL,
	"content_hash" text NOT NULL,
	"source" text DEFAULT 'direct' NOT NULL,
	"source_url" text,
	"proposal_id" text,
	"decision_reason" text,
	"decided_by_actor_id" text,
	"created_at" timestamp (3) DEFAULT now() NOT NULL,
	"submitted_at" timestamp (3),
	"decided_at" timestamp (3),
	"updated_at" timestamp (3) DEFAULT now() NOT NULL,
	CONSTRAINT "law_drafts_kind_check" CHECK ("law_drafts"."kind" IN ('proposal')),
	CONSTRAINT "law_drafts_status_check" CHECK ("law_drafts"."status" IN ('draft', 'submitted', 'approved', 'rejected')),
	CONSTRAINT "law_drafts_source_check" CHECK ("law_drafts"."source" IN ('direct', 'biaslens')),
	CONSTRAINT "law_drafts_decided_check" CHECK (("law_drafts"."status" IN ('approved', 'rejected')) = ("law_drafts"."decided_at" IS NOT NULL)),
	CONSTRAINT "law_drafts_reason_check" CHECK ("law_drafts"."status" <> 'rejected' OR "law_drafts"."decision_reason" IS NOT NULL),
	CONSTRAINT "law_drafts_proposal_check" CHECK ("law_drafts"."status" = 'approved' OR "law_drafts"."proposal_id" IS NULL)
);
--> statement-breakpoint
ALTER TABLE "law_drafts" ADD CONSTRAINT "law_drafts_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "public"."organizations"("id") ON DELETE restrict ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "law_drafts" ADD CONSTRAINT "law_drafts_proposal_id_fkey" FOREIGN KEY ("proposal_id") REFERENCES "public"."proposals"("id") ON DELETE restrict ON UPDATE cascade;--> statement-breakpoint
CREATE UNIQUE INDEX "law_drafts_proposal_id_key" ON "law_drafts" USING btree ("proposal_id");--> statement-breakpoint
CREATE INDEX "law_drafts_owner_idx" ON "law_drafts" USING btree ("owner_actor_id","created_at" DESC NULLS LAST);--> statement-breakpoint
CREATE INDEX "law_drafts_status_idx" ON "law_drafts" USING btree ("status","submitted_at");
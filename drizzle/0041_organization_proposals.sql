-- Groups for a proposed place: the proposal a group was founded for (design 2026-12-peaceful-change §5 D.1).
-- Additive: a new table, nothing existing is touched.
CREATE TABLE "organization_proposals" (
	"organization_id" text NOT NULL,
	"proposal_slug" text NOT NULL,
	"created_at" timestamp (3) DEFAULT now() NOT NULL,
	CONSTRAINT "organization_proposals_organization_id_proposal_slug_pk" PRIMARY KEY("organization_id","proposal_slug")
);
--> statement-breakpoint
ALTER TABLE "organization_proposals" ADD CONSTRAINT "organization_proposals_organization_id_organizations_id_fk" FOREIGN KEY ("organization_id") REFERENCES "public"."organizations"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "organization_proposals_slug_idx" ON "organization_proposals" USING btree ("proposal_slug");
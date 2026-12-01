-- Groups about a place: the place a group was founded for (design 2026-09-places-and-jurisdictions §4.8).
-- Additive: a new table, nothing existing is touched.
CREATE TABLE "organization_places" (
	"organization_id" text NOT NULL,
	"jurisdiction_id" text NOT NULL,
	"role" text DEFAULT 'home' NOT NULL,
	"created_at" timestamp (3) DEFAULT now() NOT NULL,
	CONSTRAINT "organization_places_organization_id_jurisdiction_id_pk" PRIMARY KEY("organization_id","jurisdiction_id"),
	CONSTRAINT "organization_places_role_check" CHECK ("organization_places"."role" IN ('home'))
);
--> statement-breakpoint
ALTER TABLE "organization_places" ADD CONSTRAINT "organization_places_organization_id_organizations_id_fk" FOREIGN KEY ("organization_id") REFERENCES "public"."organizations"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "organization_places" ADD CONSTRAINT "organization_places_jurisdiction_id_jurisdictions_id_fk" FOREIGN KEY ("jurisdiction_id") REFERENCES "public"."jurisdictions"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "organization_places_jurisdiction_idx" ON "organization_places" USING btree ("jurisdiction_id");
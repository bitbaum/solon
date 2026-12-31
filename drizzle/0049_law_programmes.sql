CREATE TABLE "law_programme_revisions" (
	"id" text PRIMARY KEY NOT NULL,
	"programme_id" text NOT NULL,
	"revision" integer NOT NULL,
	"authority" text NOT NULL,
	"title" text NOT NULL,
	"aim" text NOT NULL,
	"items" jsonb NOT NULL,
	"content_hash" text NOT NULL,
	"author" text NOT NULL,
	"proof" text NOT NULL,
	"signature" text,
	"forked_from_revision_id" text,
	"recorded_at" timestamp (3) DEFAULT now() NOT NULL,
	CONSTRAINT "law_programme_revisions_revision_check" CHECK ("law_programme_revisions"."revision" >= 1),
	CONSTRAINT "law_programme_revisions_proof_check" CHECK ("law_programme_revisions"."proof" IN ('ACCOUNT', 'BIP137')),
	CONSTRAINT "law_programme_revisions_signature_check" CHECK (("law_programme_revisions"."proof" = 'BIP137') = ("law_programme_revisions"."signature" IS NOT NULL)),
	CONSTRAINT "law_programme_revisions_fork_check" CHECK ("law_programme_revisions"."forked_from_revision_id" IS NULL OR "law_programme_revisions"."revision" = 1)
);
--> statement-breakpoint
ALTER TABLE "law_programme_revisions" ADD CONSTRAINT "law_programme_revisions_forked_from_revision_id_fkey" FOREIGN KEY ("forked_from_revision_id") REFERENCES "public"."law_programme_revisions"("id") ON DELETE restrict ON UPDATE cascade;--> statement-breakpoint
CREATE UNIQUE INDEX "law_programme_revisions_programme_revision_key" ON "law_programme_revisions" USING btree ("programme_id","revision");--> statement-breakpoint
CREATE INDEX "law_programme_revisions_authority_idx" ON "law_programme_revisions" USING btree ("authority");--> statement-breakpoint
-- Hand-written: append-only like every table of the amendment engine (0020). A programme revision
-- is written once and never changed or removed (design: docs/design/2026-12-reform-programme.md).
CREATE TRIGGER "law_programme_revisions_append_only" BEFORE UPDATE OR DELETE ON "law_programme_revisions" FOR EACH ROW EXECUTE FUNCTION "law_amendments_refuse_change"();

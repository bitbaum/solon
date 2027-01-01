CREATE TABLE "law_adoptions" (
	"amendment_id" text PRIMARY KEY NOT NULL,
	"for_authority" text NOT NULL,
	"replaces_act_id" text,
	"recorded_at" timestamp (3) DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "law_adoptions" ADD CONSTRAINT "law_adoptions_amendment_id_fkey" FOREIGN KEY ("amendment_id") REFERENCES "public"."law_amendments"("id") ON DELETE restrict ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "law_adoptions" ADD CONSTRAINT "law_adoptions_replaces_act_id_fkey" FOREIGN KEY ("replaces_act_id") REFERENCES "public"."legal_acts"("id") ON DELETE restrict ON UPDATE cascade;--> statement-breakpoint
CREATE INDEX "law_adoptions_for_authority_idx" ON "law_adoptions" USING btree ("for_authority");--> statement-breakpoint
-- Hand-written: append-only like every table of the amendment engine (0020). The target of a draft
-- is written once with it and never changed or removed (design: docs/design/2026-12-law-as-model.md).
CREATE TRIGGER "law_adoptions_append_only" BEFORE UPDATE OR DELETE ON "law_adoptions" FOR EACH ROW EXECUTE FUNCTION "law_amendments_refuse_change"();

CREATE TABLE "flows" (
	"id" text PRIMARY KEY NOT NULL,
	"from_jurisdiction_id" text NOT NULL,
	"to_jurisdiction_id" text NOT NULL,
	"metric_key" text NOT NULL,
	"valid_from" date NOT NULL,
	"valid_to" date,
	"value_numeric" numeric NOT NULL,
	"unit" text,
	"currency" varchar(3),
	"source_id" text NOT NULL,
	"method" text NOT NULL,
	"quality" text DEFAULT 'normal' NOT NULL,
	"publisher_flag" text,
	"recorded_at" timestamp (3) DEFAULT now() NOT NULL,
	"superseded_at" timestamp (3),
	CONSTRAINT "flows_between_two_places" CHECK ("flows"."from_jurisdiction_id" <> "flows"."to_jurisdiction_id"),
	CONSTRAINT "flows_method_check" CHECK ("flows"."method" IN ('imported', 'derived')),
	CONSTRAINT "flows_quality_check" CHECK ("flows"."quality" IN ('normal', 'estimated', 'provisional', 'forecast')),
	CONSTRAINT "flows_currency_check" CHECK ("flows"."currency" IS NULL OR "flows"."currency" ~ '^[A-Z]{3}$'),
	CONSTRAINT "flows_valid_period" CHECK ("flows"."valid_to" IS NULL OR "flows"."valid_from" IS NULL OR "flows"."valid_to" > "flows"."valid_from")
);
--> statement-breakpoint
ALTER TABLE "flows" ADD CONSTRAINT "flows_from_jurisdiction_id_fkey" FOREIGN KEY ("from_jurisdiction_id") REFERENCES "public"."jurisdictions"("id") ON DELETE restrict ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "flows" ADD CONSTRAINT "flows_to_jurisdiction_id_fkey" FOREIGN KEY ("to_jurisdiction_id") REFERENCES "public"."jurisdictions"("id") ON DELETE restrict ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "flows" ADD CONSTRAINT "flows_metric_key_fkey" FOREIGN KEY ("metric_key") REFERENCES "public"."place_metrics"("key") ON DELETE restrict ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "flows" ADD CONSTRAINT "flows_source_id_fkey" FOREIGN KEY ("source_id") REFERENCES "public"."sources"("id") ON DELETE restrict ON UPDATE cascade;--> statement-breakpoint
CREATE UNIQUE INDEX "flows_one_current_per_key" ON "flows" USING btree ("from_jurisdiction_id","metric_key","valid_from","to_jurisdiction_id") WHERE "flows"."superseded_at" IS NULL;--> statement-breakpoint
CREATE INDEX "flows_arrivals_idx" ON "flows" USING btree ("metric_key","to_jurisdiction_id","valid_from") WHERE "flows"."superseded_at" IS NULL;--> statement-breakpoint
-- Places rows are never deleted (0010): a flow is superseded.
CREATE TRIGGER "flows_no_delete" BEFORE DELETE ON "flows" FOR EACH ROW EXECUTE FUNCTION "places_refuse_delete"();

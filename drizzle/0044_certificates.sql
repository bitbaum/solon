CREATE TABLE "certificate_acceptors" (
	"kind_id" text NOT NULL,
	"domain" text NOT NULL,
	CONSTRAINT "certificate_acceptors_kind_id_domain_pk" PRIMARY KEY("kind_id","domain")
);
--> statement-breakpoint
CREATE TABLE "certificate_kinds" (
	"id" text PRIMARY KEY NOT NULL,
	"certifier_id" text NOT NULL,
	"title" text NOT NULL,
	"asks" text[] NOT NULL,
	"price" text NOT NULL,
	"law" text NOT NULL,
	"closed" boolean DEFAULT false NOT NULL,
	"created_at" timestamp (3) DEFAULT now() NOT NULL,
	CONSTRAINT "certificate_kinds_law_check" CHECK ("certificate_kinds"."law" IN ('no', 'yes', 'unsure')),
	CONSTRAINT "certificate_kinds_asks_check" CHECK (cardinality("certificate_kinds"."asks") > 0)
);
--> statement-breakpoint
CREATE TABLE "certificates" (
	"code" text PRIMARY KEY NOT NULL,
	"kind_id" text NOT NULL,
	"holder" text NOT NULL,
	"paid_by" text NOT NULL,
	"given_on" date NOT NULL,
	"stopped_on" date,
	"created_at" timestamp (3) DEFAULT now() NOT NULL,
	CONSTRAINT "certificates_paid_by_check" CHECK ("certificates"."paid_by" IN ('holder', 'employer', 'certifier', 'nobody')),
	CONSTRAINT "certificates_holder_check" CHECK ("certificates"."holder" <> '' OR "certificates"."stopped_on" IS NOT NULL)
);
--> statement-breakpoint
CREATE TABLE "certifiers" (
	"id" text PRIMARY KEY NOT NULL,
	"owner_account" text,
	"name" text NOT NULL,
	"reach" text NOT NULL,
	"domain" text,
	"hidden" boolean DEFAULT false NOT NULL,
	"created_at" timestamp (3) DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "certificate_acceptors" ADD CONSTRAINT "certificate_acceptors_kind_id_certificate_kinds_id_fk" FOREIGN KEY ("kind_id") REFERENCES "public"."certificate_kinds"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "certificate_kinds" ADD CONSTRAINT "certificate_kinds_certifier_id_certifiers_id_fk" FOREIGN KEY ("certifier_id") REFERENCES "public"."certifiers"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "certificates" ADD CONSTRAINT "certificates_kind_id_certificate_kinds_id_fk" FOREIGN KEY ("kind_id") REFERENCES "public"."certificate_kinds"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "certificate_kinds_certifier_idx" ON "certificate_kinds" USING btree ("certifier_id");--> statement-breakpoint
CREATE INDEX "certificates_kind_idx" ON "certificates" USING btree ("kind_id");--> statement-breakpoint
CREATE UNIQUE INDEX "certifiers_owner_account_key" ON "certifiers" USING btree ("owner_account");
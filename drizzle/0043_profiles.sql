CREATE TABLE "profile_places" (
	"profile_id" text NOT NULL,
	"jurisdiction_id" text NOT NULL,
	"kind" text NOT NULL,
	CONSTRAINT "profile_places_profile_id_jurisdiction_id_pk" PRIMARY KEY("profile_id","jurisdiction_id"),
	CONSTRAINT "profile_places_kind_check" CHECK ("profile_places"."kind" IN ('live', 'follow'))
);
--> statement-breakpoint
CREATE TABLE "profile_voices" (
	"amendment_id" text NOT NULL,
	"voice" text NOT NULL,
	"profile_id" text NOT NULL,
	"shown" boolean DEFAULT true NOT NULL,
	CONSTRAINT "profile_voices_amendment_id_voice_pk" PRIMARY KEY("amendment_id","voice"),
	CONSTRAINT "profile_voices_voice_check" CHECK ("profile_voices"."voice" LIKE 'anon:%')
);
--> statement-breakpoint
CREATE TABLE "profiles" (
	"id" text PRIMARY KEY NOT NULL,
	"owner_tag" text,
	"handle" text NOT NULL,
	"name" text NOT NULL,
	"bio" text DEFAULT '' NOT NULL,
	"hidden" boolean DEFAULT false NOT NULL,
	CONSTRAINT "profiles_deleted_check" CHECK (("profiles"."owner_tag" IS NULL) = ("profiles"."handle" LIKE '~%') AND ("profiles"."owner_tag" IS NOT NULL OR ("profiles"."name" = '' AND "profiles"."bio" = '')))
);
--> statement-breakpoint
ALTER TABLE "profile_places" ADD CONSTRAINT "profile_places_profile_id_profiles_id_fk" FOREIGN KEY ("profile_id") REFERENCES "public"."profiles"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "profile_places" ADD CONSTRAINT "profile_places_jurisdiction_id_jurisdictions_id_fk" FOREIGN KEY ("jurisdiction_id") REFERENCES "public"."jurisdictions"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "profile_voices" ADD CONSTRAINT "profile_voices_amendment_id_law_amendments_id_fk" FOREIGN KEY ("amendment_id") REFERENCES "public"."law_amendments"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "profile_voices" ADD CONSTRAINT "profile_voices_profile_id_profiles_id_fk" FOREIGN KEY ("profile_id") REFERENCES "public"."profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "profile_places_jurisdiction_idx" ON "profile_places" USING btree ("jurisdiction_id");--> statement-breakpoint
CREATE INDEX "profile_voices_profile_idx" ON "profile_voices" USING btree ("profile_id");--> statement-breakpoint
CREATE UNIQUE INDEX "profiles_owner_tag_key" ON "profiles" USING btree ("owner_tag");--> statement-breakpoint
CREATE UNIQUE INDEX "profiles_handle_key" ON "profiles" USING btree ("handle");
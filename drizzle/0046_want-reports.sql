CREATE TABLE "want_reports" (
	"town" text NOT NULL,
	"want" text NOT NULL,
	"who" text NOT NULL,
	"cost" integer,
	"days" integer,
	"said_on" date NOT NULL,
	CONSTRAINT "want_reports_town_want_who_pk" PRIMARY KEY("town","want","who"),
	CONSTRAINT "want_reports_said_check" CHECK ("want_reports"."cost" IS NOT NULL OR "want_reports"."days" IS NOT NULL),
	CONSTRAINT "want_reports_range_check" CHECK (coalesce("want_reports"."cost", 0) >= 0 AND coalesce("want_reports"."days", 0) >= 0)
);

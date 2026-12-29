CREATE TABLE "wants" (
	"town" text NOT NULL,
	"want" text NOT NULL,
	"kind" text NOT NULL,
	"who" text NOT NULL,
	"said_on" date NOT NULL,
	CONSTRAINT "wants_town_want_kind_who_pk" PRIMARY KEY("town","want","kind","who"),
	CONSTRAINT "wants_kind_check" CHECK ("wants"."kind" IN ('need', 'offer'))
);

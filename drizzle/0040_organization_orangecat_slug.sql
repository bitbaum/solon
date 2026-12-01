-- The OrangeCat group a Solon group is bound to, by its address, so a place page can link where money is given.
-- Additive: one nullable column.
ALTER TABLE "organizations" ADD COLUMN "orangecat_group_slug" text;
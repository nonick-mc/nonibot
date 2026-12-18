ALTER TYPE "public"."target_name" ADD VALUE 'role_log' BEFORE 'voice_log';--> statement-breakpoint
CREATE TABLE "public_setting"."role_log" (
	"guild_id" text PRIMARY KEY NOT NULL,
	"enabled" boolean NOT NULL,
	"channel" text,
	"ignore_roles" text[] NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone
);
--> statement-breakpoint
ALTER TABLE "public_setting"."role_log" ADD CONSTRAINT "role_log_guild_id_guild_id_fk" FOREIGN KEY ("guild_id") REFERENCES "public"."guild"("id") ON DELETE cascade ON UPDATE no action;
ALTER TYPE "public"."action_type" ADD VALUE 'pin_custom_message' BEFORE 'create_custom_action';--> statement-breakpoint
ALTER TYPE "public"."action_type" ADD VALUE 'unpin_custom_message' BEFORE 'create_custom_action';--> statement-breakpoint
CREATE TABLE "custom_message_pin" (
	"channel_id" text PRIMARY KEY NOT NULL,
	"guild_id" text NOT NULL,
	"custom_message_id" uuid NOT NULL,
	"message_id" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone
);
--> statement-breakpoint
ALTER TABLE "custom_message_pin" ADD CONSTRAINT "custom_message_pin_guild_id_guild_id_fk" FOREIGN KEY ("guild_id") REFERENCES "public"."guild"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "custom_message_pin" ADD CONSTRAINT "custom_message_pin_custom_message_id_custom_message_id_fk" FOREIGN KEY ("custom_message_id") REFERENCES "public"."custom_message"("id") ON DELETE cascade ON UPDATE no action;
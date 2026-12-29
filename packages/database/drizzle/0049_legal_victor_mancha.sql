ALTER TABLE "custom_message" DROP CONSTRAINT "custom_message_guild_id_message_id_unique";--> statement-breakpoint
ALTER TABLE "custom_message" DROP COLUMN "channel_id";--> statement-breakpoint
ALTER TABLE "custom_message" DROP COLUMN "message_id";
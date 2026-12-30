import type { APIMessageTopLevelComponent } from 'discord-api-types/v10';
import { jsonb, pgTable, text, uuid } from 'drizzle-orm/pg-core';
import { timestamps } from '../utils';
import { guild } from './guild';

export const customMessage = pgTable('custom_message', {
  id: uuid('id').primaryKey().defaultRandom(),
  guildId: text('guild_id')
    .notNull()
    .references(() => guild.id, { onDelete: 'cascade' }),
  name: text('name').notNull(),
  components: jsonb('components').array().$type<APIMessageTopLevelComponent[]>().notNull(),
  ...timestamps,
});

export const customMessagePin = pgTable('custom_message_pin', {
  channelId: text('channel_id').primaryKey(),
  guildId: text('guild_id')
    .notNull()
    .references(() => guild.id, { onDelete: 'cascade' }),
  customMessageId: uuid('custom_message_id')
    .notNull()
    .references(() => customMessage.id, { onDelete: 'cascade' }),
  messageId: text('message_id').notNull(),
  ...timestamps,
});

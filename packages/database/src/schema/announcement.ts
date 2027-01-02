import { boolean, pgTable, text, timestamp, uuid } from 'drizzle-orm/pg-core';
import { timestamps } from '../utils';

export const announcement = pgTable('announcement', {
  id: uuid('id').primaryKey().defaultRandom(),
  enabled: boolean('enabled').notNull(),
  message: text('message').notNull(),
  linkLabel: text('link_label'),
  linkUrl: text('link_url'),
  userCreatedBefore: timestamp('user_created_before', { withTimezone: true }),
  ...timestamps,
});

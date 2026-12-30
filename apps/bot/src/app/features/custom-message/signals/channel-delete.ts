import { customMessagePin } from '@repo/database';
import { Events } from 'discord.js';
import { eq } from 'drizzle-orm';
import { execute, Signal } from 'sunar';
import { db } from '@/src/lib/db';

export const signal = new Signal(Events.ChannelDelete);

execute(signal, async (channel) => {
  await db.delete(customMessagePin).where(eq(customMessagePin.channelId, channel.id));
});

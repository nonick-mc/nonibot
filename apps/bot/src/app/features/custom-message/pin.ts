import { customMessage, customMessagePin } from '@repo/database';
import {
  DiscordAPIError,
  MessageFlags,
  PermissionFlagsBits,
  RESTJSONErrorCodes,
  type TextChannel,
} from 'discord.js';
import { and, eq, inArray } from 'drizzle-orm';
import { db } from '@/src/lib/db';

const RepostDelay = 5_000;

const scheduled = new Set<string>();
const running = new Set<string>();

export function scheduleRepost(channel: TextChannel) {
  if (scheduled.has(channel.id)) return;
  scheduled.add(channel.id);

  setTimeout(async () => {
    scheduled.delete(channel.id);
    if (running.has(channel.id)) return scheduleRepost(channel);

    running.add(channel.id);
    await repost(channel).catch((e) => console.error('[custom-message-pin]', e));
    running.delete(channel.id);
  }, RepostDelay);
}

export async function unpinMessages(channelId: string, messageIds: string[]) {
  await db
    .delete(customMessagePin)
    .where(
      and(
        eq(customMessagePin.channelId, channelId),
        inArray(customMessagePin.messageId, messageIds),
      ),
    );
}

async function repost(channel: TextChannel) {
  const [pin] = await db
    .select({ messageId: customMessagePin.messageId, components: customMessage.components })
    .from(customMessagePin)
    .innerJoin(customMessage, eq(customMessage.id, customMessagePin.customMessageId))
    .where(eq(customMessagePin.channelId, channel.id));
  if (!pin || channel.lastMessageId === pin.messageId) return;

  const me = channel.guild.members.me;
  if (
    !me ||
    !channel
      .permissionsFor(me)
      .has([
        PermissionFlagsBits.ViewChannel,
        PermissionFlagsBits.SendMessages,
        PermissionFlagsBits.ReadMessageHistory,
      ])
  )
    return;

  const oldMessage = await channel.messages
    .fetch({ message: pin.messageId, force: true })
    .catch((e) => {
      if (e instanceof DiscordAPIError && e.code === RESTJSONErrorCodes.UnknownMessage) return null;
      throw e;
    });
  if (!oldMessage) return unpinMessages(channel.id, [pin.messageId]);

  const newMessage = await channel.send({
    components: pin.components,
    flags: [MessageFlags.IsComponentsV2, MessageFlags.SuppressNotifications],
    allowedMentions: { parse: [] },
  });

  const updated = await db
    .update(customMessagePin)
    .set({ messageId: newMessage.id })
    .where(
      and(
        eq(customMessagePin.channelId, channel.id),
        eq(customMessagePin.messageId, pin.messageId),
      ),
    )
    .returning({ channelId: customMessagePin.channelId })
    .catch((e) => {
      console.error('[custom-message-pin]', e);
      return [];
    });

  await (updated.length ? oldMessage : newMessage).delete();
}

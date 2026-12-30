'use server';

import { auditLog, customAction, customMessage, customMessagePin } from '@repo/database';
import { collectInteractiveComponents, parseCustomActionCustomId } from '@repo/shared';
import {
  type APIMessageTopLevelComponent,
  ChannelType,
  MessageFlags,
  PermissionFlagsBits,
  type RESTPostAPIChannelMessageJSONBody,
} from 'discord-api-types/v10';
import { and, count, eq, inArray, sql } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';
import { db } from '@/lib/db';
import { createChannelMessage, editChannelMessage, getChannels } from '@/lib/discord/api';
import { hasPermission } from '@/lib/discord/utils';
import { guildActionClient } from '@/lib/safe-action/client';
import { ActionClientError } from '@/lib/safe-action/error';
import {
  createFormSchema,
  defaultComponents,
  deleteFormSchema,
  editSentFormSchema,
  maxPinsPerMessage,
  maxSavedMessages,
  parseMessageUrl,
  pinRequiredPermissions,
  sendSavedFormSchema,
  unpinFormSchema,
  updateFormSchema,
} from './schema';

/** ボタンのカスタムアクションが、このサーバーに存在するか検証する */
async function assertCustomActionsExist(guildId: string, components: unknown) {
  const actionIds = collectInteractiveComponents(components).flatMap(
    (c) => parseCustomActionCustomId(c.customId) ?? [],
  );
  if (!actionIds.length) return;

  const found = await db.query.customAction.findMany({
    where: and(eq(customAction.guildId, guildId), inArray(customAction.id, actionIds)),
    columns: { id: true },
  });
  if (!actionIds.every((id) => found.some((a) => a.id === id))) {
    throw new ActionClientError('存在しないカスタムアクションが含まれています。');
  }
}

const findSavedMessage = async (guildId: string, id: string) => {
  const saved = await db.query.customMessage.findFirst({
    where: and(eq(customMessage.id, id), eq(customMessage.guildId, guildId)),
  });
  if (!saved) throw new ActionClientError('保存されたメッセージが見つかりません。');
  return saved;
};

type SendOptions = {
  channelTypes?: ChannelType[];
  permissions?: bigint[];
  body?: RESTPostAPIChannelMessageJSONBody;
};

async function sendToChannel(
  guildId: string,
  channelId: string,
  components: APIMessageTopLevelComponent[],
  {
    channelTypes = [ChannelType.GuildText, ChannelType.GuildAnnouncement],
    permissions = [PermissionFlagsBits.SendMessages],
    body,
  }: SendOptions = {},
) {
  const channels = await getChannels(guildId);
  const channel = channels.find((ch) => ch.id === channelId);
  if (!channel || !channelTypes.includes(channel.type)) {
    throw new ActionClientError('送信先のチャンネルが無効です。');
  }
  if (!permissions.every((permission) => hasPermission(channel.bot_permissions, permission))) {
    throw new ActionClientError('このチャンネルでのnonibotの権限が不足しています。');
  }

  return createChannelMessage(guildId, channelId, {
    components,
    flags: MessageFlags.IsComponentsV2,
    ...body,
  }).catch(() => {
    throw new ActionClientError(
      'メッセージを送信できませんでした。nonibotの権限を確認してください。',
    );
  });
}

async function updatePinnedMessages(
  guildId: string,
  id: string,
  components: APIMessageTopLevelComponent[],
) {
  const pins = await db.query.customMessagePin.findMany({
    where: and(eq(customMessagePin.guildId, guildId), eq(customMessagePin.customMessageId, id)),
  });
  const results = await Promise.allSettled(
    pins.map((pin) =>
      editChannelMessage(guildId, pin.channelId, pin.messageId, {
        components,
        flags: MessageFlags.IsComponentsV2,
      }),
    ),
  );
  for (const result of results) {
    if (result.status === 'rejected') console.error('[custom-message-pin]', result.reason);
  }
}

export const createCustomMessage = guildActionClient
  .inputSchema(createFormSchema)
  .action(async ({ parsedInput: { name }, bindArgsParsedInputs: [guildId], ctx: { session } }) => {
    const components = defaultComponents;

    const id = await db.transaction(async (tx) => {
      await tx.execute(sql`select pg_advisory_xact_lock(hashtext(${guildId}))`);
      const [{ total }] = await tx
        .select({ total: count() })
        .from(customMessage)
        .where(eq(customMessage.guildId, guildId));
      if (total >= maxSavedMessages) {
        throw new ActionClientError(
          `保存できるメッセージは${maxSavedMessages}件までです。不要なメッセージを削除してください。`,
        );
      }
      const [created] = await tx
        .insert(customMessage)
        .values({ guildId, name, components })
        .returning({ id: customMessage.id });
      return created.id;
    });

    await db.insert(auditLog).values({
      guildId,
      authorId: session.user.id,
      targetName: 'custom_message',
      actionType: 'create_custom_message',
      after: { name, components },
    });

    revalidatePath('/');
    return { id, name, components };
  });

export const sendSavedMessage = guildActionClient
  .inputSchema(sendSavedFormSchema)
  .action(
    async ({
      parsedInput: { id, channelId },
      bindArgsParsedInputs: [guildId],
      ctx: { session },
    }) => {
      const { name, components } = await findSavedMessage(guildId, id);
      await assertCustomActionsExist(guildId, components);

      const message = await sendToChannel(guildId, channelId, components);

      await db.insert(auditLog).values({
        guildId,
        authorId: session.user.id,
        targetName: 'custom_message',
        actionType: 'send_custom_message',
        after: { channelId, messageId: message.id, name, components },
      });
    },
  );

export const pinSavedMessage = guildActionClient
  .inputSchema(sendSavedFormSchema)
  .action(
    async ({
      parsedInput: { id, channelId },
      bindArgsParsedInputs: [guildId],
      ctx: { session },
    }) => {
      const { name, components } = await findSavedMessage(guildId, id);
      await assertCustomActionsExist(guildId, components);

      const messageId = await db.transaction(async (tx) => {
        await tx
          .select({ id: customMessage.id })
          .from(customMessage)
          .where(eq(customMessage.id, id))
          .for('update');
        const [{ total }] = await tx
          .select({ total: count() })
          .from(customMessagePin)
          .where(eq(customMessagePin.customMessageId, id));
        if (total >= maxPinsPerMessage) {
          throw new ActionClientError(
            `1つのメッセージを固定できるチャンネルは${maxPinsPerMessage}件までです。`,
          );
        }

        const reserved = await tx
          .insert(customMessagePin)
          .values({ channelId, guildId, customMessageId: id, messageId: '' })
          .onConflictDoNothing()
          .returning({ channelId: customMessagePin.channelId });

        if (!reserved.length) {
          throw new ActionClientError(
            'このチャンネルには既にメッセージが固定されています。先に固定を解除してください。',
          );
        }

        const message = await sendToChannel(guildId, channelId, components, {
          channelTypes: [ChannelType.GuildText],
          permissions: pinRequiredPermissions,
          body: {
            flags: MessageFlags.IsComponentsV2 | MessageFlags.SuppressNotifications,
            allowed_mentions: { parse: [] },
          },
        });
        await tx
          .update(customMessagePin)
          .set({ messageId: message.id })
          .where(eq(customMessagePin.channelId, channelId));
        return message.id;
      });

      await db.insert(auditLog).values({
        guildId,
        authorId: session.user.id,
        targetName: 'custom_message',
        actionType: 'pin_custom_message',
        after: { channelId, messageId, name, components },
      });

      revalidatePath('/');
    },
  );

export const unpinSavedMessage = guildActionClient
  .inputSchema(unpinFormSchema)
  .action(
    async ({
      parsedInput: { id, channelId },
      bindArgsParsedInputs: [guildId],
      ctx: { session },
    }) => {
      const { name } = await findSavedMessage(guildId, id);

      const [pin] = await db
        .delete(customMessagePin)
        .where(
          and(
            eq(customMessagePin.channelId, channelId),
            eq(customMessagePin.guildId, guildId),
            eq(customMessagePin.customMessageId, id),
          ),
        )
        .returning({ messageId: customMessagePin.messageId });

      if (pin) {
        await db.insert(auditLog).values({
          guildId,
          authorId: session.user.id,
          targetName: 'custom_message',
          actionType: 'unpin_custom_message',
          before: { channelId, messageId: pin.messageId, name },
        });
      }

      revalidatePath('/');
    },
  );

export const editSentMessage = guildActionClient
  .inputSchema(editSentFormSchema)
  .action(
    async ({ parsedInput: { id, url }, bindArgsParsedInputs: [guildId], ctx: { session } }) => {
      const target = parseMessageUrl(url);
      if (target?.guildId !== guildId) {
        throw new ActionClientError('このサーバーのメッセージのURLを入力してください。');
      }
      const { channelId, messageId } = target;

      const pin = await db.query.customMessagePin.findFirst({
        where: and(
          eq(customMessagePin.channelId, channelId),
          eq(customMessagePin.messageId, messageId),
        ),
        columns: { channelId: true },
      });
      if (pin) {
        throw new ActionClientError(
          '固定中のメッセージは置き換えることができません。固定を解除してから編集してください。',
        );
      }

      const { name, components } = await findSavedMessage(guildId, id);
      await assertCustomActionsExist(guildId, components);

      await editChannelMessage(guildId, channelId, messageId, {
        components,
        flags: MessageFlags.IsComponentsV2,
      }).catch((e) => {
        if (e?.status === 404) throw new ActionClientError('メッセージが見つかりません。');
        if (e?.status === 403) {
          throw new ActionClientError(
            'メッセージを編集できませんでした。nonibotが送信したメッセージかどうかと、nonibotの権限を確認してください。',
          );
        }
        throw new ActionClientError('メッセージを編集できませんでした。');
      });

      await db.insert(auditLog).values({
        guildId,
        authorId: session.user.id,
        targetName: 'custom_message',
        actionType: 'edit_sent_custom_message',
        after: { channelId, messageId, name, components },
      });
    },
  );

export const updateCustomMessage = guildActionClient
  .inputSchema(updateFormSchema)
  .action(
    async ({
      parsedInput: { id, ...input },
      bindArgsParsedInputs: [guildId],
      ctx: { session },
    }) => {
      const saved = await findSavedMessage(guildId, id);
      const name = input.name ?? saved.name;
      const components = input.components ?? saved.components;

      await db
        .update(customMessage)
        .set({ name, components })
        .where(and(eq(customMessage.id, id), eq(customMessage.guildId, guildId)));

      await db.insert(auditLog).values({
        guildId,
        authorId: session.user.id,
        targetName: 'custom_message',
        actionType: 'update_custom_message',
        before: { name: saved.name, components: saved.components },
        after: { name, components },
      });

      if (input.components) await updatePinnedMessages(guildId, id, components);

      revalidatePath('/');
    },
  );

export const deleteSavedMessageAction = guildActionClient
  .inputSchema(deleteFormSchema)
  .action(async ({ parsedInput: { id }, bindArgsParsedInputs: [guildId], ctx: { session } }) => {
    const saved = await findSavedMessage(guildId, id);

    await db.delete(customMessage).where(eq(customMessage.id, id));

    await db.insert(auditLog).values({
      guildId,
      authorId: session.user.id,
      targetName: 'custom_message',
      actionType: 'delete_custom_message',
      before: {
        name: saved.name,
        components: saved.components,
      },
    });

    revalidatePath('/');
  });

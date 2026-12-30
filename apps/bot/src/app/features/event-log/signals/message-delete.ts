import {
  AuditLogEvent,
  channelMention,
  ContainerBuilder,
  Events,
  type Guild,
  HeadingLevel,
  heading,
  hyperlink,
  type Message,
  MessageFlags,
  SectionBuilder,
  SeparatorBuilder,
  SeparatorSpacingSize,
  subtext,
  TextDisplayBuilder,
  ThumbnailBuilder,
  type User,
  unorderedList,
} from 'discord.js';
import { execute, Signal } from 'sunar';
import { consumeDeleteLogIgnore } from '@/src/app/shared/delete-log-ignore';
import { addMessageContent } from '@/src/app/shared/message-content';
import { Default, Destructive, getAppEmoji, Primary } from '@/src/constants/emoji';
import { db } from '@/src/lib/db';
import { baseField, channelField, timeField, userField } from '@/src/lib/format';
import { sendEventLog } from '../send-log';

export const signal = new Signal(Events.MessageDelete);

execute(signal, async (message) => {
  const guild = message.guild;
  if (!guild) return;
  if (message.partial || message.flags.has(MessageFlags.Ephemeral)) return;
  if (message.applicationId === message.client.user.id) return;

  // AutoMod Plusによる削除は、AutoMod Plus側のログで通知される。固定メッセージの再送に伴う削除は記録しない
  if (consumeDeleteLogIgnore(message.id)) return;

  const setting = await db.query.msgDeleteLogSetting.findFirst({
    where: (setting, { eq }) => eq(setting.guildId, guild.id),
  });

  const executor = await resolveExecutor(guild, message);
  const channel = message.channel;
  const beforeMsg = await channel?.messages
    .fetch({ before: message.id, limit: 1 })
    .then((v) => v.first())
    .catch(() => null);
  const contentsLabel = 'メッセージの内容';

  const container = new ContainerBuilder()
    .addSectionComponents(
      new SectionBuilder()
        .setThumbnailAccessory(new ThumbnailBuilder().setURL(message.author.displayAvatarURL()))
        .addTextDisplayComponents(
          new TextDisplayBuilder().setContent(
            heading(`${getAppEmoji(Destructive.trash2)} メッセージ削除`, HeadingLevel.Three),
          ),
          new TextDisplayBuilder().setContent(
            unorderedList([
              userField(Default.userRound, '送信者', message.author),
              channel
                ? channelField(Default.hash, 'チャンネル', channel)
                : baseField(Default.hash, 'チャンネル', channelMention(message.channelId)),
              timeField(Default.calendarClock, '送信時刻', message.createdAt),
              userField(Primary.userRoundPen, '削除者', executor),
            ]),
          ),
        ),
    )
    .addSeparatorComponents(new SeparatorBuilder().setSpacing(SeparatorSpacingSize.Large))
    .addTextDisplayComponents(
      new TextDisplayBuilder().setContent(
        subtext(
          beforeMsg?.url
            ? `${contentsLabel}（${hyperlink('直前のメッセージに移動', beforeMsg.url)}）`
            : contentsLabel,
        ),
      ),
    );

  const files = await addMessageContent(container, message);

  await sendEventLog(guild, setting, { components: [container], files }, executor.id);
});

// メッセージ削除の実行者を取得
async function resolveExecutor(guild: Guild, message: Message): Promise<User> {
  const author = message.author;

  const logs = await guild
    .fetchAuditLogs({ type: AuditLogEvent.MessageDelete, limit: 1 })
    .catch(() => null);
  const entry = logs?.entries.first();

  const isModeratorDelete =
    entry && // 監査ログが存在する
    entry.targetId === author.id && // 監査ログの対象がメッセージの投稿者と一致する
    entry.extra.channel.id === message.channelId && // 監査ログの対象チャンネルが、削除が発生したチャンネルと一致する
    Date.now() - entry.createdTimestamp < 5000; // 監査ログが5秒以内に作成されている

  return isModeratorDelete && entry.executor ? entry.executor.fetch() : author;
}

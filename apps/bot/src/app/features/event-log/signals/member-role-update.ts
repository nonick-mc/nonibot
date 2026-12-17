import {
  AuditLogEvent,
  Colors,
  ContainerBuilder,
  Events,
  type GuildAuditLogsEntry,
  HeadingLevel,
  heading,
  roleMention,
  SectionBuilder,
  TextDisplayBuilder,
  ThumbnailBuilder,
  unorderedList,
} from 'discord.js';
import { execute, Signal } from 'sunar';
import { Default, Destructive, getAppEmoji, Primary, Success } from '@/src/constants/emoji';
import { db } from '@/src/lib/db';
import { baseField, reasonField, userField } from '@/src/lib/format';
import { sendEventLog } from '../send-log';

export const signal = new Signal(Events.GuildAuditLogEntryCreate);

const kinds = [
  {
    key: '$add',
    title: 'ロール付与',
    label: '追加したロール',
    emoji: Success.tagPlus,
    color: Colors.Green,
  },
  {
    key: '$remove',
    title: 'ロール剥奪',
    label: '剥奪したロール',
    emoji: Destructive.tagX,
    color: Colors.Red,
  },
] as const;

execute(signal, async (auditLogEntry, guild) => {
  if (auditLogEntry.action !== AuditLogEvent.MemberRoleUpdate) return;

  const { changes, executor, target, reason } =
    auditLogEntry as GuildAuditLogsEntry<AuditLogEvent.MemberRoleUpdate>;
  if (!executor || !target) return;

  const setting = await db.query.roleLogSetting.findFirst({
    where: (setting, { eq }) => eq(setting.guildId, guild.id),
  });
  if (!setting?.enabled) return;

  const resolvedTarget = target.partial ? await target.fetch() : target;
  const resolvedExecutor = executor.partial ? await executor.fetch() : executor;

  for (const { key, title, label, emoji, color } of kinds) {
    const roles = changes.find((c) => c.key === key)?.new as { id: string }[] | undefined;
    if (!roles?.length) continue;

    const fields = [
      userField(Default.userRound, '対象者', resolvedTarget),
      baseField(Default.shieldAlert, label, roles.map((r) => roleMention(r.id)).join(' ')),
      userField(Primary.userRoundPen, '実行者', resolvedExecutor),
    ];
    if (reason) fields.push(reasonField(Primary.messageSquareText, '理由', reason));

    const container = new ContainerBuilder()
      .setAccentColor(color)
      .addSectionComponents(
        new SectionBuilder()
          .setThumbnailAccessory(new ThumbnailBuilder().setURL(resolvedTarget.displayAvatarURL()))
          .addTextDisplayComponents(
            new TextDisplayBuilder().setContent(
              heading(`${getAppEmoji(emoji)} ${title}`, HeadingLevel.Three),
            ),
            new TextDisplayBuilder().setContent(unorderedList(fields)),
          ),
      );

    await sendEventLog(guild, setting, { components: [container] }, auditLogEntry.executorId);
  }
});

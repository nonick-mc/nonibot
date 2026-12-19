import {
  AuditLogEvent,
  type Guild,
  type MessageCreateOptions,
  PermissionFlagsBits,
} from 'discord.js';

export async function sendWelcomeMessage(guild: Guild, message: MessageCreateOptions) {
  try {
    // 監査ログから導入者を特定できない場合は、サーバーのオーナーに送信する
    let recipient = (await guild.fetchOwner()).user;
    if (guild.members.me?.permissions.has(PermissionFlagsBits.ViewAuditLog)) {
      const logs = await guild.fetchAuditLogs({ limit: 1, type: AuditLogEvent.BotAdd });
      const entry = logs.entries.first();
      if (entry?.targetId === guild.client.user.id && entry.executor) {
        recipient = await entry.executor.fetch();
      }
    }

    await recipient.send(message);
  } catch (error) {
    // 導入直後の退出や DM の受信拒否で送信できなくても、サーバーの登録は維持する
    console.warn(
      'ウェルカムメッセージを送信できませんでした',
      error instanceof Error ? error.message : error,
    );
  }
}

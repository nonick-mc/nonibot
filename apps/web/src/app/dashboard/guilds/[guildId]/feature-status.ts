import {
  autoChangeVerifyLevelSetting,
  autoCreateThreadRule,
  autoModSetting,
  autoPublicSetting,
  banLogSetting,
  joinMessageSetting,
  kickLogSetting,
  leaveMessageSetting,
  levelSetting,
  msgDeleteLogSetting,
  msgEditLogSetting,
  msgExpandSetting,
  reportSetting,
  roleLogSetting,
  timeoutLogSetting,
  verificationSetting,
  voiceLogSetting,
} from '@repo/database';
import { and, eq } from 'drizzle-orm';
import { cache } from 'react';
import { db } from '@/lib/db';

type SettingTable =
  | typeof joinMessageSetting
  | typeof leaveMessageSetting
  | typeof levelSetting
  | typeof reportSetting
  | typeof banLogSetting
  | typeof roleLogSetting
  | typeof kickLogSetting
  | typeof timeoutLogSetting
  | typeof voiceLogSetting
  | typeof msgDeleteLogSetting
  | typeof msgEditLogSetting
  | typeof msgExpandSetting
  | typeof autoChangeVerifyLevelSetting
  | typeof autoPublicSetting
  | typeof autoModSetting
  | typeof verificationSetting;

export const getFeatureStatuses = cache(
  async (guildId: string): Promise<Record<string, boolean>> => {
    const isEnabled = async (table: SettingTable) => {
      const [row] = await db
        .select({ enabled: table.enabled })
        .from(table)
        .where(eq(table.guildId, guildId))
        .limit(1);
      return row?.enabled ?? false;
    };

    const [
      joinMessage,
      leaveMessage,
      level,
      report,
      eventLogs,
      messageExpand,
      autoChangeVerificationLevel,
      autoPublic,
      autoCreateThread,
      automodPlus,
      verification,
    ] = await Promise.all([
      isEnabled(joinMessageSetting),
      isEnabled(leaveMessageSetting),
      isEnabled(levelSetting),
      isEnabled(reportSetting),
      Promise.all(
        [
          banLogSetting,
          roleLogSetting,
          kickLogSetting,
          timeoutLogSetting,
          voiceLogSetting,
          msgDeleteLogSetting,
          msgEditLogSetting,
        ].map(isEnabled),
      ),
      isEnabled(msgExpandSetting),
      isEnabled(autoChangeVerifyLevelSetting),
      isEnabled(autoPublicSetting),
      db
        .select({ enabled: autoCreateThreadRule.enabled })
        .from(autoCreateThreadRule)
        .where(
          and(eq(autoCreateThreadRule.guildId, guildId), eq(autoCreateThreadRule.enabled, true)),
        )
        .limit(1)
        .then((rows) => rows.length > 0),
      isEnabled(autoModSetting),
      isEnabled(verificationSetting),
    ]);

    return {
      'join-message': joinMessage,
      'leave-message': leaveMessage,
      level,
      report,
      'event-log': eventLogs.some(Boolean),
      'message-expand': messageExpand,
      'auto-change-verification-level': autoChangeVerificationLevel,
      'auto-public': autoPublic,
      'auto-create-thread': autoCreateThread,
      'automod-plus': automodPlus,
      verification,
    };
  },
);

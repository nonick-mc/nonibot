import type { APIMessageTopLevelComponent } from 'discord-api-types/v10';
import { boolean, integer, jsonb, pgEnum, pgSchema, text } from 'drizzle-orm/pg-core';
import { timestamps } from '../utils';
import { guild } from './guild';

export const settingSchema = pgSchema('public_setting');

const guildId = text('guild_id')
  .primaryKey()
  .references(() => guild.id, { onDelete: 'cascade' });

// #region JoinMessage
export const sendTriggerEnum = pgEnum('send_trigger', ['joined', 'passedMembershipGate']);
export const joinMessageSetting = settingSchema.table('join_message', {
  guildId,
  enabled: boolean('enabled').notNull(),
  channel: text('channel'),
  sendTrigger: sendTriggerEnum('send_trigger').notNull(),
  ignoreBot: boolean('ignore_bot').notNull(),
  messageComponents: jsonb('message_components')
    .array()
    .$type<APIMessageTopLevelComponent[]>()
    .notNull(),
  dmEnabled: boolean('dm_enabled').notNull(),
  dmMessageComponents: jsonb('dm_message_components')
    .array()
    .$type<APIMessageTopLevelComponent[]>()
    .notNull(),
  ...timestamps,
});
// #endregion

// #region LeaveMessage
export const leaveMessageSetting = settingSchema.table('leave_message', {
  guildId,
  enabled: boolean('enabled').notNull(),
  channel: text('channel'),
  ignoreBot: boolean('ignore_bot').notNull(),
  messageComponents: jsonb('message_components')
    .array()
    .$type<APIMessageTopLevelComponent[]>()
    .notNull(),
  ...timestamps,
});
// #endregion

// #region Report
export const reportSetting = settingSchema.table('report', {
  guildId,
  enabled: boolean('enabled').notNull(),
  channel: text('channel'),
  resolvedForumTag: text('resolved_forum_tag'),
  ignoredForumTag: text('ignored_forum_tag'),
  messageCategories: jsonb('message_categories').array().$type<{ label: string }[]>().notNull(),
  userCategories: jsonb('user_categories').array().$type<{ label: string }[]>().notNull(),
  ignoreRoles: text('ignore_roles').array().notNull(),
  showModerateLog: boolean('show_moderate_log').notNull(),
  mentionRoles: text('mention_roles').array().notNull(),
  ...timestamps,
});
// #endregion

// #region EventLog
const baseLogSetting = {
  guildId,
  enabled: boolean('enabled').notNull(),
  channel: text('channel'),
  ignoreRoles: text('ignore_roles').array().notNull(),
  ...timestamps,
};

export const timeoutLogSetting = settingSchema.table('timeout_log', baseLogSetting);
export const kickLogSetting = settingSchema.table('kick_log', baseLogSetting);
export const banLogSetting = settingSchema.table('ban_log', baseLogSetting);
export const roleLogSetting = settingSchema.table('role_log', baseLogSetting);
export const voiceLogSetting = settingSchema.table('voice_log', baseLogSetting);
export const msgDeleteLogSetting = settingSchema.table('message_delete_log', baseLogSetting);
export const msgEditLogSetting = settingSchema.table('message_edit_log', baseLogSetting);
// #endregion

// #region MessageExpand
export const msgExpandSetting = settingSchema.table('message_expand', {
  guildId,
  enabled: boolean('enabled').notNull(),
  allowExternalGuild: boolean('allow_external_guild').notNull(),
  onlyOwnGuild: boolean('only_own_guild').notNull(),
  ignoreChannels: text('ignore_channels').array().notNull(),
  ignoreChannelTypes: integer('ignore_channel_types').array().notNull(),
  ignorePrefixes: text('ignore_prefixes').array().notNull(),
  ...timestamps,
});
// #endregion

// #region AutoChangeVerifyLevel
export const autoChangeVerifyLevelSetting = settingSchema.table('auto_change_verify_level', {
  guildId,
  enabled: boolean('enabled').notNull(),
  startHour: integer('start_hour').notNull(),
  endHour: integer('end_hour').notNull(),
  level: integer('level').notNull(),
  // 期間内のみ、期間外に戻すべき認証レベルを一時的に保存する(期間外はnull)
  defaultLevel: integer('default_level'),
  enableLog: boolean('enable_log').notNull(),
  logChannel: text('log_channel'),
  ...timestamps,
});
// #endregion

// #region AutoPublic
export const autoPublicSetting = settingSchema.table('auto_public', {
  guildId,
  enabled: boolean('enabled').notNull(),
  channels: text('channels').array().notNull(),
  reactOnFailure: boolean('react_on_failure').notNull(),
  ignoreRoles: text('ignore_roles').array().notNull(),
  ignoreWebhooks: boolean('ignore_webhooks').notNull(),
  ...timestamps,
});
// #endregion

// #region AutoMod
export const autoModSetting = settingSchema.table('auto_mod', {
  guildId,
  enabled: boolean('enabled').notNull(),
  enableDomainFilter: boolean('enable_domain_filter').notNull(),
  enableInviteUrlFilter: boolean('enable_invite_url_filter').notNull(),
  enableTokenFilter: boolean('enable_token_filter').notNull(),
  domainList: text('domain_list').array().notNull(),
  ignoreChannels: text('ignore_channels').array().notNull(),
  ignoreRoles: text('ignore_roles').array().notNull(),
  enableLog: boolean('enable_log').notNull(),
  logChannel: text('log_channel'),
  ...timestamps,
});
// #endregion

// #region Verification
export const captchaTypeEnum = pgEnum('captcha_type', ['button', 'image', 'web']);
export const verificationSetting = settingSchema.table('verification', {
  guildId,
  enabled: boolean('enabled').notNull(),
  role: text('role'),
  captchaType: captchaTypeEnum('captcha_type').notNull(),
  messageComponents: jsonb('message_components')
    .array()
    .$type<APIMessageTopLevelComponent[]>()
    .notNull(),
  ...timestamps,
});
// #endregion

// #region Level
export const levelNotifyModeEnum = pgEnum('level_notify_mode', [
  'sameChannel',
  'fixedChannel',
  'none',
]);
export const levelSetting = settingSchema.table('level', {
  guildId,
  enabled: boolean('enabled').notNull(),
  notifyMode: levelNotifyModeEnum('notify_mode').notNull(),
  notifyChannel: text('notify_channel'),
  notifyMessageComponents: jsonb('notify_message_components')
    .array()
    .$type<APIMessageTopLevelComponent[]>()
    .notNull(),
  ignoreChannels: text('ignore_channels').array().notNull(),
  ignoreRoles: text('ignore_roles').array().notNull(),
  roleRewards: jsonb('role_rewards').array().$type<LevelRoleReward[]>().notNull(),
  ...timestamps,
});

export type LevelRoleReward = {
  level: number;
  roleId: string;
  mode: 'add' | 'replace';
};
// #endregion

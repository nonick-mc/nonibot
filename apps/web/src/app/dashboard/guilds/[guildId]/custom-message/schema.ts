import { customActionAllowedComponent } from '@repo/shared';
import {
  type APIMessageTopLevelComponent,
  ComponentType,
  PermissionFlagsBits,
  SeparatorSpacingSize,
} from 'discord-api-types/v10';
import { z } from 'zod';
import { createMessageUserComponentsSchema, SnowflakeRegex } from '@/lib/discord/zod';

z.config(z.locales.ja());

export const maxSavedMessages = 20;
export const maxPinsPerMessage = 5;

export const defaultComponents: APIMessageTopLevelComponent[] = [
  {
    type: ComponentType.Container,
    accent_color: 2384875,
    spoiler: false,
    components: [
      {
        type: ComponentType.TextDisplay,
        content:
          '### カスタムメッセージへようこそ！\n画面左（モバイルデバイスの場合は「エディター」タブ）から、メッセージの内容を編集してください。',
      },
      { type: ComponentType.Separator, divider: true, spacing: SeparatorSpacingSize.Large },
      {
        type: ComponentType.TextDisplay,
        content:
          '「保存」ボタンでメッセージを保存した後、「送信」ボタンとその右のメニューから、以下の操作を行うことが出来ます。\n* カスタムメッセージを特定のチャンネルに送信する\n* nonibotが送信したメッセージを編集する\n* メッセージを特定のチャンネルに固定する',
      },
    ],
  },
];

const componentsSchema = createMessageUserComponentsSchema(undefined, [
  customActionAllowedComponent,
]);
const nameSchema = z.string().trim().min(1, '保存名を入力してください。').max(50);

export const editorFormSchema = z.object({
  name: nameSchema,
  components: componentsSchema,
});

export const createFormSchema = editorFormSchema.pick({ name: true });
export const updateFormSchema = editorFormSchema.partial().extend({ id: z.uuid() });
export const deleteFormSchema = z.object({ id: z.uuid() });

const messageUrlRegex =
  /^https:\/\/(?:(?:ptb|canary)\.)?discord(?:app)?\.com\/channels\/(\d{17,19})\/(\d{17,19})\/(\d{17,19})\/?$/;

/** DiscordのメッセージURLからIDを取り出す。形式が違う場合は`null`を返す */
export function parseMessageUrl(url: string) {
  const match = messageUrlRegex.exec(url);
  return match && { guildId: match[1], channelId: match[2], messageId: match[3] };
}

export const sendSavedFormSchema = z.object({
  id: z.uuid(),
  channelId: z.string().regex(SnowflakeRegex, 'チャンネルを選択してください。'),
});

export const unpinFormSchema = sendSavedFormSchema;

export const pinRequiredPermissions = [
  PermissionFlagsBits.ViewChannel,
  PermissionFlagsBits.SendMessages,
  PermissionFlagsBits.ReadMessageHistory,
];

export const editSentFormSchema = z.object({
  id: z.uuid(),
  url: z.string().trim().regex(messageUrlRegex, 'メッセージのURLを入力してください。'),
});

import { customActionAllowedComponent } from '@repo/shared';
import { z } from 'zod';
import { createMessageUserComponentsSchema, SnowflakeRegex } from '@/lib/discord/zod';

z.config(z.locales.ja());

/** 保存できるメッセージの上限 */
export const maxSavedMessages = 20;

const componentsSchema = createMessageUserComponentsSchema(undefined, [
  customActionAllowedComponent,
]);
const nameSchema = z.string().trim().min(1, '保存名を入力してください。').max(50);

export const editorFormSchema = z.object({
  name: nameSchema,
  components: componentsSchema,
});

export const createFormSchema = z.object({
  channelId: z.string().regex(SnowflakeRegex, 'チャンネルを選択してください。'),
  components: componentsSchema,
  save: z.boolean(),
  name: z.string().trim().max(50, '保存名は50文字以内で入力してください。'),
});

export const sendFormSchema = z.object({
  channelId: z.string().regex(SnowflakeRegex, '無効なIDです。'),
  components: componentsSchema,
  name: nameSchema.optional(),
});

export const updateFormSchema = editorFormSchema
  .partial({ components: true })
  .extend({ id: z.uuid() });

export const deleteFormSchema = z.object({
  id: z.uuid(),
  deleteDiscordMessage: z.boolean(),
});

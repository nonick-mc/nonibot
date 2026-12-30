import type { Placeholder } from '@repo/placeholders';
import {
  type BaseAllowedComponent,
  collectInteractiveComponents,
  isAllowedComponent,
} from '@repo/shared';
import {
  ButtonStyle,
  ComponentType,
  SeparatorSpacingSize,
  ThumbnailSize,
} from 'discord-api-types/v10';
import z from 'zod';
import emojiRegex from '@/lib/twemoji-regex';
import {
  countTotalComponents,
  countTotalTextLength,
  MaxTotalComponents,
  MaxTotalTextLength,
} from './utils';

export const SnowflakeRegex = /^\d{17,19}$/;

export const snowflakeIdSchema = z.string().regex(SnowflakeRegex, '無効なIDです').nullable();

export const snowflakeArraySchema = z
  .array(z.string().regex(SnowflakeRegex, '無効なIDです'))
  .refine((v) => new Set(v).size === v.length, '重複した値が含まれています。');

const UnicodeEmojiRegex = new RegExp(`^(?:${emojiRegex.source})$`);
const CustomEmojiNameRegex = /^\w{2,32}$/;

function isValidEmoji({ id, name }: { id?: string; name: string }) {
  if (id) return CustomEmojiNameRegex.test(name);
  const bare = name.replaceAll('\ufe0f', '');
  return bare !== '' && (UnicodeEmojiRegex.test(name) || UnicodeEmojiRegex.test(bare));
}

function escapeRegExp(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function createUrlOrPlaceholderSchema(placeholders?: Placeholder) {
  const urlPlaceholderKeys = placeholders?.filter((p) => p.type === 'url').map((p) => p.key) ?? [];
  const placeholderRegex = urlPlaceholderKeys.length
    ? new RegExp(`^\\{\\{\\s*(?:${urlPlaceholderKeys.map(escapeRegExp).join('|')})\\s*\\}\\}$`)
    : null;

  return z
    .string({ error: '有効なURLを入力してください。' })
    .min(1, '有効なURLを入力してください。')
    .refine((value) => Boolean(placeholderRegex?.test(value)) || z.url().safeParse(value).success, {
      error: '有効なURLを入力してください。',
    });
}

function createUserComponentV2Schema(
  placeholders: Placeholder | undefined,
  allowedComponents: readonly BaseAllowedComponent[],
) {
  const UnfurledMediaItem = z.object({
    url: createUrlOrPlaceholderSchema(placeholders),
  });

  const MediaGalleryItem = z.object({
    media: UnfurledMediaItem,
    description: z.string().max(1024).nullable().optional(),
    spoiler: z.boolean().optional(),
  });

  const TextDisplay = z.object({
    type: z.literal(ComponentType.TextDisplay),
    id: z.number().int().optional(),
    content: z.string().min(1, 'テキストを入力してください。'),
  });

  const Thumbnail = z.object({
    type: z.literal(ComponentType.Thumbnail),
    id: z.number().int().optional(),
    media: UnfurledMediaItem,
    description: z.string().max(1024).nullable().optional(),
    spoiler: z.boolean().optional(),
    size: z.enum(ThumbnailSize).optional(),
  });

  const MediaGallery = z.object({
    type: z.literal(ComponentType.MediaGallery),
    id: z.number().int().optional(),
    items: z.array(MediaGalleryItem).min(1, '画像が少なくとも1つ以上必要です。').max(10),
  });

  const File = z.object({
    type: z.literal(ComponentType.File),
    id: z.number().int().optional(),
    file: UnfurledMediaItem,
    spoiler: z.boolean().optional(),
  });

  const Separator = z.object({
    type: z.literal(ComponentType.Separator),
    id: z.number().int().optional(),
    divider: z.boolean().optional(),
    spacing: z.enum(SeparatorSpacingSize).optional(),
  });

  const ButtonBase = z.object({
    type: z.literal(ComponentType.Button),
    id: z.number().int().optional(),
    label: z
      .string()
      .max(80)
      .optional()
      .transform((v) => v || undefined),
    emoji: z
      .object({
        id: z.string().regex(SnowflakeRegex).optional(),
        name: z.string().min(1).max(32),
        animated: z.boolean().optional(),
      })
      .refine(isValidEmoji, '無効な絵文字です。')
      .nullish()
      .transform((v) => v ?? undefined),
  });

  const hasLabelOrEmoji = (v: { label?: string; emoji?: object }) => !!(v.label || v.emoji);
  const hasLabelOrEmojiParams = {
    error: 'ラベルまたは絵文字を設定してください。',
    path: ['label'],
  };

  // 許可されたcustom_idのみを受け付ける
  const InteractiveButton = ButtonBase.extend({
    style: z.union([
      z.literal(ButtonStyle.Primary),
      z.literal(ButtonStyle.Secondary),
      z.literal(ButtonStyle.Success),
      z.literal(ButtonStyle.Danger),
    ]),
    custom_id: z
      .string({ error: 'アクションを選択してください。' })
      .min(1, 'アクションを選択してください。')
      .refine(
        (customId) =>
          !customId ||
          isAllowedComponent(allowedComponents, { type: ComponentType.Button, customId }),
        { error: 'アクションを選択してください。' },
      ),
  }).refine(hasLabelOrEmoji, hasLabelOrEmojiParams);

  const LinkButton = ButtonBase.extend({
    style: z.literal(ButtonStyle.Link),
    url: createUrlOrPlaceholderSchema(placeholders).max(512),
  }).refine(hasLabelOrEmoji, hasLabelOrEmojiParams);

  const Button = z.discriminatedUnion('style', [InteractiveButton, LinkButton]);

  const ActionRow = z.object({
    type: z.literal(ComponentType.ActionRow),
    id: z.number().int().optional(),
    components: z
      .array(z.discriminatedUnion('type', [Button]))
      .min(1, '要素が少なくとも1つ以上必要です。')
      .max(5)
      .refine((c) => c.every((x) => x.type === c[0]?.type), '同じ種類の要素のみ配置できます。'),
  });

  const Section = z.object({
    type: z.literal(ComponentType.Section),
    id: z.number().int().optional(),
    components: z.array(TextDisplay).min(1, '要素が少なくとも1つ以上必要です。').max(3),
    accessory: z
      .discriminatedUnion('type', [Thumbnail, Button])
      // エディターでは未設定をnullで表す (RHFはundefinedを初期値にフォールバックするため)
      .nullable()
      .transform((v, ctx) => {
        if (v) return v;
        ctx.addIssue({ code: 'custom', message: 'サムネイルまたはボタンを設定してください。' });
        return z.NEVER;
      }),
  });

  const ComponentsInCollapsibleItem = [
    Section,
    TextDisplay,
    MediaGallery,
    File,
    Separator,
    ActionRow,
  ] as const;

  const CollapsibleItem = z.object({
    label: z.string().trim().min(1, 'ラベルを入力してください。').max(100),
    description: z
      .string()
      .trim()
      .max(100)
      .optional()
      .transform((v) => v || undefined),
    expanded: z.boolean().optional(),
    components: z
      .array(z.discriminatedUnion('type', ComponentsInCollapsibleItem))
      .min(1, '要素が少なくとも1つ以上必要です。'),
  });

  const Collapsible = z.object({
    type: z.literal(ComponentType.Collapsible),
    id: z.number().int().optional(),
    items: z.array(CollapsibleItem).min(1, '項目が少なくとも1つ以上必要です。').max(10),
  });

  const ComponentsInContainer = [...ComponentsInCollapsibleItem, Collapsible] as const;

  const Container = z.object({
    type: z.literal(ComponentType.Container),
    id: z.number().int().optional(),
    accent_color: z
      .number()
      .int()
      .min(0)
      .max(0xffffff)
      .nullable()
      .optional()
      .transform((v) => v ?? undefined),
    spoiler: z.boolean().optional(),
    components: z
      .array(z.discriminatedUnion('type', ComponentsInContainer))
      .min(1, '要素が少なくとも1つ以上必要です。'),
  });

  const TopLevelComponent = z.discriminatedUnion('type', [Container, ...ComponentsInContainer]);

  return {
    TextDisplay,
    Thumbnail,
    MediaGallery,
    File,
    Separator,
    Section,
    Button,
    ActionRow,
    Collapsible,
    Container,
    TopLevelComponent,
  };
}

/**
 * @param allowedComponents 設置を許可するインタラクティブコンポーネント。未指定の場合は設置できない。
 */
export function createMessageUserComponentsSchema(
  placeholders?: Placeholder,
  allowedComponents: readonly BaseAllowedComponent[] = [],
) {
  const { TopLevelComponent } = createUserComponentV2Schema(placeholders, allowedComponents);

  return z
    .array(TopLevelComponent)
    .min(1, '要素が少なくとも1つ以上必要です。')
    .superRefine((components, ctx) => {
      if (countTotalComponents(components) > MaxTotalComponents) {
        ctx.addIssue({
          code: 'custom',
          message: `要素の合計が${MaxTotalComponents}を超えています`,
        });
      }
      if (countTotalTextLength(components) > MaxTotalTextLength) {
        ctx.addIssue({
          code: 'custom',
          message: `テキストの合計が${MaxTotalTextLength}文字を超えています`,
        });
      }
      // custom_idはコンポーネントの種類に関係なくメッセージ内で一意である必要がある
      const interactives = collectInteractiveComponents(components);
      for (const { customId, path } of interactives) {
        // 未選択(空)のものは、選択を求めるエラーだけを出す
        if (!customId || interactives.filter((c) => c.customId === customId).length < 2) continue;
        ctx.addIssue({
          code: 'custom',
          message: '同じ動作のコンポーネントを複数設置することはできません。',
          path: [...path, 'custom_id'],
        });
      }
    });
}

/**
 * 空配列を未設定として扱い、`defaultValue`にフォールバックする。
 * DBの`message_components`は未設定のレコードで空配列になるため、`min(1)`を満たさない。
 */
export function messageComponentsWithDefault(
  schema: MessageUserComponentsSchema,
  defaultValue: z.output<MessageUserComponentsSchema>,
) {
  return z
    .transform((value: z.input<MessageUserComponentsSchema> | undefined) =>
      value?.length === 0 ? undefined : value,
    )
    .pipe(schema.default(defaultValue));
}

export type MessageUserComponentsSchema = ReturnType<typeof createMessageUserComponentsSchema>;

import { ComponentType, SeparatorSpacingSize, ThumbnailSize } from 'discord-api-types/v10';
import type z from 'zod';
import type { MessageUserComponentsSchema } from '@/lib/discord/zod';

type Component = z.input<MessageUserComponentsSchema>[number];
type Section = Extract<Component, { type: ComponentType.Section }>;
type Collapsible = Extract<Component, { type: ComponentType.Collapsible }>;
type Thumbnail = Extract<Section['accessory'], { type: ComponentType.Thumbnail }>;

export const defaultCollapsibleItem: Collapsible['items'][number] = {
  label: '',
  description: '',
  expanded: false,
  components: [],
};

export const defaultComponentValues: {
  [K in
    | ComponentType.TextDisplay
    | ComponentType.Section
    | ComponentType.MediaGallery
    | ComponentType.Separator
    | ComponentType.Container
    | ComponentType.Collapsible
    | ComponentType.ActionRow
    | ComponentType.Thumbnail]: Extract<Component | Thumbnail, { type: K }>;
} = {
  [ComponentType.TextDisplay]: {
    type: ComponentType.TextDisplay,
    content: '',
  },
  [ComponentType.Section]: {
    type: ComponentType.Section,
    components: [],
    accessory: null,
  },
  [ComponentType.MediaGallery]: {
    type: ComponentType.MediaGallery,
    items: [{ media: { url: '' }, spoiler: false }],
  },
  [ComponentType.Separator]: {
    type: ComponentType.Separator,
    divider: true,
    spacing: SeparatorSpacingSize.Small,
  },
  [ComponentType.Container]: {
    type: ComponentType.Container,
    accent_color: null,
    spoiler: false,
    components: [],
  },
  [ComponentType.Collapsible]: {
    type: ComponentType.Collapsible,
    items: [defaultCollapsibleItem],
  },
  [ComponentType.ActionRow]: {
    type: ComponentType.ActionRow,
    components: [],
  },
  [ComponentType.Thumbnail]: {
    type: ComponentType.Thumbnail,
    media: { url: '' },
    spoiler: false,
    size: ThumbnailSize.LargeResponsive,
  },
};

'use client';

import { ComponentType, SeparatorSpacingSize, ThumbnailSize } from 'discord-api-types/v10';
import { ChevronDownIcon } from 'lucide-react';
import { useContext } from 'react';
import type z from 'zod';
import type { MessageUserComponentsSchema } from '@/lib/discord/zod';
import { cn } from '@/lib/utils';
import {
  CollapsibleContent,
  CollapsibleTrigger,
  Collapsible as ShadcnCollapsible,
} from '../../ui/collapsible';
import { Separator as ShadcnSeparator } from '../../ui/separator';
import { DiscordButton } from './button';
import { PreviewResourcesContext } from './context';
import { DiscordImage, resolveUrlPlaceholder } from './image';
import { DiscordMarkdown } from './markdown';

type PreviewComponents = z.input<MessageUserComponentsSchema>;
type PreviewComponent = PreviewComponents[number];

type ComponentProps<T extends ComponentType> = {
  component: Extract<PreviewComponent, { type: T }>;
};

export function TextDisplay({ component }: ComponentProps<ComponentType.TextDisplay>) {
  return (
    <div className='leading-snug'>
      <DiscordMarkdown content={component.content} />
    </div>
  );
}

const thumbnailSizeClasses: Record<ThumbnailSize, string> = {
  [ThumbnailSize.LargeResponsive]: 'size-21.25 @max-[480.02px]/message:size-15',
  [ThumbnailSize.Large]: 'size-21.25',
  [ThumbnailSize.MediumResponsive]: 'size-15 @max-[480.02px]/message:size-10',
  [ThumbnailSize.Medium]: 'size-15',
  [ThumbnailSize.Small]: 'size-10',
};

export function Section({ component }: ComponentProps<ComponentType.Section>) {
  const isSingleLine =
    component.components.length === 1 && !component.components[0].content.includes('\n');
  const centerAccessory = isSingleLine && component.accessory?.type === ComponentType.Button;

  const accessory = (() => {
    switch (component.accessory?.type) {
      case ComponentType.Button:
        return (
          <DiscordButton
            className='shrink-0'
            buttonStyle={component.accessory.style}
            label={component.accessory.label}
            emoji={component.accessory.emoji}
          />
        );
      case ComponentType.Thumbnail:
        return (
          <DiscordImage
            src={component.accessory.media.url}
            alt={component.accessory.description ?? undefined}
            spoiler={component.accessory.spoiler}
            className={cn(
              'shrink-0 rounded-md',
              thumbnailSizeClasses[component.accessory.size ?? ThumbnailSize.LargeResponsive],
            )}
          />
        );
      default:
        return null;
    }
  })();

  return (
    <div className={cn('flex gap-3', centerAccessory ? 'items-center' : 'items-start')}>
      <div className='flex flex-1 min-w-0 flex-col gap-1 leading-snug'>
        {component.components.map((textComp, i) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: There are no usable elements other than the index
          <DiscordMarkdown key={i} content={textComp.content} />
        ))}
      </div>
      {accessory}
    </div>
  );
}

export function MediaGallery({ component }: ComponentProps<ComponentType.MediaGallery>) {
  const { placeholders } = useContext(PreviewResourcesContext);
  const items = component.items.filter((item) => item.media.url);
  if (!items.length) return null;

  if (items.length === 1) {
    const isPlaceholder = resolveUrlPlaceholder(items[0].media.url, placeholders) !== undefined;
    return (
      <DiscordImage
        src={items[0].media.url}
        alt={items[0].description ?? undefined}
        spoiler={items[0].spoiler}
        className={cn('rounded-md', isPlaceholder && 'aspect-square')}
      />
    );
  }

  if (items.length === 3) {
    return (
      <div className='grid grid-cols-2 gap-1 overflow-hidden rounded-md'>
        <DiscordImage
          src={items[0].media.url}
          alt={items[0].description ?? undefined}
          spoiler={items[0].spoiler}
          className='row-span-2 h-full aspect-square'
        />
        <DiscordImage
          src={items[1].media.url}
          alt={items[1].description ?? undefined}
          spoiler={items[1].spoiler}
        />
        <DiscordImage
          src={items[2].media.url}
          alt={items[2].description ?? undefined}
          spoiler={items[2].spoiler}
        />
      </div>
    );
  }

  return (
    <div className='grid grid-cols-2 gap-1 overflow-hidden rounded-md'>
      {items.map((item, i) => (
        <DiscordImage
          // biome-ignore lint/suspicious/noArrayIndexKey: There are no usable elements other than the index
          key={i}
          src={item.media.url}
          alt={item.description ?? undefined}
          spoiler={item.spoiler}
          className='aspect-square'
        />
      ))}
    </div>
  );
}

export function Separator({ component }: ComponentProps<ComponentType.Separator>) {
  return (
    <ShadcnSeparator
      className={cn(
        { 'my-2': component.spacing === SeparatorSpacingSize.Large },
        { 'bg-transparent': !component.divider },
      )}
    />
  );
}

export function ActionRow({ component }: ComponentProps<ComponentType.ActionRow>) {
  return (
    <div className='flex flex-wrap gap-2'>
      {component.components.map((child, i) => {
        switch (child.type) {
          case ComponentType.Button:
            return (
              <DiscordButton
                // biome-ignore lint/suspicious/noArrayIndexKey: There are no usable elements other than the index
                key={i}
                buttonStyle={child.style}
                label={child.label}
                emoji={child.emoji}
              />
            );
          default:
            return null;
        }
      })}
    </div>
  );
}

export function Collapsible({ component }: ComponentProps<ComponentType.Collapsible>) {
  if (!component.items.length) return null;

  return (
    <div
      className={cn(
        'flex flex-col',
        'not-in-[.discord-container]:rounded-md not-in-[.discord-container]:border not-in-[.discord-container]:bg-discord-card not-in-[.discord-container]:p-4',
        'in-[.discord-container]:not-last:border-b in-[.discord-container]:not-last:pb-2',
      )}
    >
      {component.items.map((item, i) => (
        <ShadcnCollapsible
          // biome-ignore lint/suspicious/noArrayIndexKey: 初期状態の変更をプレビューの開閉に反映するため、expandedもkeyに含める
          key={`${i}-${item.expanded}`}
          defaultOpen={item.expanded}
          className='border-b py-2 first:pt-0 last:border-b-0 last:pb-0'
        >
          <CollapsibleTrigger className='group flex w-full cursor-pointer items-center justify-between gap-2 text-left'>
            <div className='min-w-0 wrap-anywhere'>
              <div className='line-clamp-1 min-h-4.5 text-[14px] leading-4.5 font-medium'>
                {item.label}
              </div>
              {item.description && (
                <div className='line-clamp-2 text-[12px] leading-4 text-discord-secondary'>
                  {item.description}
                </div>
              )}
            </div>
            <ChevronDownIcon className='size-4.5 shrink-0 -rotate-90 transition-transform duration-200 ease-out group-data-panel-open:rotate-0' />
          </CollapsibleTrigger>
          <CollapsibleContent className='h-(--collapsible-panel-height) overflow-hidden transition-[height] duration-200 ease-in-out data-starting-style:h-0 data-ending-style:h-0'>
            <div className='flex flex-col gap-2 pt-2'>
              {item.components.map((child, childIndex) => (
                // biome-ignore lint/suspicious/noArrayIndexKey: There are no usable elements other than the index
                <ComponentV2 key={childIndex} component={child} />
              ))}
            </div>
          </CollapsibleContent>
        </ShadcnCollapsible>
      ))}
    </div>
  );
}

export function Container({ component }: ComponentProps<ComponentType.Container>) {
  const accentColor = component.accent_color;
  const hasAccent = accentColor != null;

  if (!component.components.length) return null;

  return (
    <div className='relative overflow-hidden rounded-md border bg-discord-card'>
      <div
        className={cn('relative', component.spoiler && 'blur-xl pointer-events-none select-none')}
      >
        {hasAccent && (
          <div
            className='absolute bottom-0 left-0 top-0 w-1'
            style={{
              backgroundColor: `#${accentColor.toString(16).padStart(6, '0')}`,
            }}
          />
        )}
        <div className='discord-container flex flex-col gap-2 p-4'>
          {component.components.map((child, i) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: There are no usable elements other than the index
            <ComponentV2 key={i} component={child as PreviewComponent} />
          ))}
        </div>
      </div>
      {component.spoiler && (
        <div className='absolute inset-0 flex cursor-pointer items-center justify-center'>
          <span className='rounded-full bg-black/60 px-2 py-1 @sm:px-3 @sm:py-2 text-md font-bold text-white'>
            ネタバレ
          </span>
        </div>
      )}
    </div>
  );
}

export function ComponentV2({ component }: { component: PreviewComponent }) {
  switch (component.type) {
    case ComponentType.TextDisplay:
      return <TextDisplay component={component} />;
    case ComponentType.Section:
      return <Section component={component} />;
    case ComponentType.MediaGallery:
      return <MediaGallery component={component} />;
    case ComponentType.Separator:
      return <Separator component={component} />;
    case ComponentType.Collapsible:
      return <Collapsible component={component} />;
    case ComponentType.Container:
      return <Container component={component} />;
    case ComponentType.ActionRow:
      return <ActionRow component={component} />;
    default:
      return null;
  }
}

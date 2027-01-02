import { Links } from '@repo/shared/constants';
import { ComponentType } from 'discord-api-types/v10';
import { CheckIcon } from 'lucide-react';
import { useState } from 'react';
import type z from 'zod';
import type { MessageUserComponentsSchema } from '@/lib/discord/zod';
import { cn } from '@/lib/utils';
import type { MessageResources } from '../resources';
import { ComponentV2 } from './components-v2';
import { PreviewResourcesContext, type PreviewTheme, PreviewThemeContext } from './context';

export type MessageAuthor = {
  username: string;
  avatarUrl?: string;
  showAppTag?: boolean;
  verified?: boolean;
};

const defaultAuthor: MessageAuthor = {
  username: 'nonibot',
  avatarUrl: Links.AvatarUrl,
  showAppTag: true,
  verified: true,
};

export type MessagePreviewProps = {
  components: z.input<MessageUserComponentsSchema>;
  author?: MessageAuthor;
  resources?: Pick<MessageResources, 'roles' | 'channels' | 'placeholders'>;
  /** プレビューに適用するテーマ。省略するとページのテーマに従う */
  theme?: PreviewTheme;
  disabled?: boolean;
  className?: string;
};

export function DiscordMessage({
  components,
  author = defaultAuthor,
  resources = {},
  theme,
  disabled,
  className,
}: MessagePreviewProps) {
  const { username, avatarUrl, showAppTag, verified } = author;
  const [renderTime] = useState(() => new Date());
  const timeStr = renderTime.toLocaleTimeString('ja-JP', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: false,
  });

  return (
    <PreviewThemeContext.Provider value={theme}>
      <PreviewResourcesContext.Provider value={resources}>
        <div
          className={cn(
            'flex flex-col max-sm:p-4 p-6 bg-discord-background border rounded-lg',
            theme,
            { 'opacity-50': disabled },
            className,
          )}
        >
          <div className='discord-theme min-h-0 flex-1 overflow-y-auto scroll-fade-y no-scrollbar text-foreground'>
            <div className='flex gap-4'>
              {/** biome-ignore lint/performance/noImgElement: ユーザーが任意にURLを指定できるため */}
              <img
                src={avatarUrl}
                alt={username}
                className='mt-0.5 size-10 shrink-0 rounded-full'
              />
              <div className='flex-1 min-w-0'>
                <div className='flex flex-wrap items-center gap-x-1'>
                  <span className='text-base font-medium leading-5.5 text-discord-strong'>
                    {username}
                  </span>
                  {showAppTag && (
                    <span className='flex h-3.75 items-center rounded bg-discord-primary px-[4.4px] text-[12.8px] font-semibold leading-3.75 text-white'>
                      {verified && <CheckIcon className='-ml-[3.2px] size-4' />}
                      アプリ
                    </span>
                  )}
                  <span className='ml-1 text-xs font-medium leading-5.5 text-discord-timestamp'>
                    {timeStr}
                  </span>
                </div>
                <div className='@container/message max-w-150'>
                  {components.length > 0 && (
                    // Container・Collapsible・Section・TextDisplayは一番幅の広いものに揃える
                    <div className='mt-1 grid grid-cols-[auto_1fr] gap-y-2'>
                      {components.map((component, i) => (
                        <div
                          // biome-ignore lint/suspicious/noArrayIndexKey: index以外に使用できない
                          key={i}
                          className={cn(
                            'min-w-0',
                            component.type === ComponentType.Container ||
                              component.type === ComponentType.Collapsible ||
                              component.type === ComponentType.Section ||
                              component.type === ComponentType.TextDisplay
                              ? 'col-start-1'
                              : 'col-span-2',
                          )}
                        >
                          <ComponentV2 component={component} />
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </PreviewResourcesContext.Provider>
    </PreviewThemeContext.Provider>
  );
}

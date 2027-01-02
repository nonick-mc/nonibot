import { EyeIcon, MoonIcon, PencilIcon, PlusIcon, SunIcon } from 'lucide-react';
import { useTheme } from 'next-themes';
import { type ReactNode, useState } from 'react';
import { useFieldArray, useFormContext, Watch } from 'react-hook-form';
import type { z } from 'zod';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import type { MessageUserComponentsSchema } from '@/lib/discord/zod';
import { cn } from '@/lib/utils';
import type { PreviewTheme } from '../preview/context';
import { DiscordMessage } from '../preview/message';
import type { MessageResources } from '../resources';
import { ComponentsV2Editor } from '.';
import { EditorResourcesContext, useIsComponentLimitReached } from './context';
import { AddComponentMenuItems } from './editors/component-list';
import { defaultComponentValues } from './schema';

type ComponentsV2EditorPanelProps = {
  resources?: MessageResources;
  /** 「要素を追加」メニューを受け取り、フッターを描画する */
  footer: (addMenu: ReactNode) => ReactNode;
};

/**
 * エディタ・プレビュー・要素追加メニューのセット。モバイルではエディタ/プレビューをタブで切り替える。
 * `components` フィールドを持つ FormProvider の内側で、高さが決まった flex-col の親の中に置く。
 */
export function ComponentsV2EditorPanel({ resources = {}, footer }: ComponentsV2EditorPanelProps) {
  const [activeTab, setActiveTab] = useState<'editor' | 'preview'>('editor');
  const { resolvedTheme } = useTheme();
  // 未選択の間は、現在適用されているテーマに合わせる
  const [selectedTheme, setSelectedTheme] = useState<PreviewTheme>();
  const previewTheme = selectedTheme ?? (resolvedTheme === 'light' ? 'light' : 'dark');
  const form = useFormContext<{ components: z.input<MessageUserComponentsSchema> }>();
  const { fields, append, remove, move } = useFieldArray({
    control: form.control,
    name: 'components',
  });
  const isLimitReached = useIsComponentLimitReached();

  const addMenu = (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button className='max-sm:w-full' variant='outline' disabled={isLimitReached}>
            <PlusIcon />
            要素を追加
          </Button>
        }
      />
      <DropdownMenuContent side='top' align='start'>
        <AddComponentMenuItems onAdd={(type) => append(defaultComponentValues[type])} />
      </DropdownMenuContent>
    </DropdownMenu>
  );

  return (
    <EditorResourcesContext.Provider value={resources}>
      <Tabs
        className='md:hidden'
        value={activeTab}
        onValueChange={(v) => setActiveTab(v as 'editor' | 'preview')}
      >
        <TabsList className='w-full'>
          <TabsTrigger value='editor'>
            <PencilIcon />
            エディター
          </TabsTrigger>
          <TabsTrigger value='preview'>
            <EyeIcon />
            プレビュー
          </TabsTrigger>
        </TabsList>
      </Tabs>
      <div className='flex-1 flex gap-3 min-h-0'>
        <ComponentsV2Editor
          className={cn(
            'flex-1 overflow-y-auto p-0.5 scroll-fade-y no-scrollbar',
            activeTab === 'preview' && 'max-md:hidden',
          )}
          name='components'
          fields={fields}
          remove={remove}
          move={move}
        />
        <div
          className={cn(
            'relative flex flex-1 min-w-0 flex-col',
            activeTab === 'editor' && 'max-md:hidden',
          )}
        >
          <Watch
            control={form.control}
            name='components'
            render={(components) => (
              <DiscordMessage
                components={components}
                resources={resources}
                theme={previewTheme}
                className='flex-1 min-h-0 rounded-xl'
              />
            )}
          />
          <Tabs
            className='absolute top-2 right-2'
            value={previewTheme}
            onValueChange={(v) => setSelectedTheme(v as PreviewTheme)}
          >
            <TabsList className='h-8!' aria-label='プレビューのテーマ'>
              <TabsTrigger value='light' aria-label='ライト' title='ライト'>
                <SunIcon />
              </TabsTrigger>
              <TabsTrigger value='dark' aria-label='ダーク' title='ダーク'>
                <MoonIcon />
              </TabsTrigger>
            </TabsList>
          </Tabs>
        </div>
      </div>
      {footer(addMenu)}
    </EditorResourcesContext.Provider>
  );
}

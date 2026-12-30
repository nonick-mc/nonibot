'use client';

import { ThumbnailSize } from 'discord-api-types/v10';
import {
  EyeIcon,
  EyeOffIcon,
  ImageIcon,
  LinkIcon,
  RulerDimensionLineIcon,
  SlidersHorizontalIcon,
} from 'lucide-react';
import { useRef } from 'react';
import { Controller, useFormContext, useWatch } from 'react-hook-form';
import {
  ControlledField,
  ControlledFieldError,
  ControlledFieldLabel,
} from '@/components/rhf/field';
import { ControlledSelect, ControlledSelectTrigger } from '@/components/rhf/select';
import { Button } from '@/components/ui/button';
import { FieldContent } from '@/components/ui/field';
import { InputGroup, InputGroupAddon, InputGroupButton } from '@/components/ui/input-group';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { SelectContent, SelectGroup, SelectItem, SelectValue } from '@/components/ui/select';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { ComponentEditorContext } from '../context';
import { DebouncedUrlInput } from '../debounced-url-input';
import { EditorCard } from '../editor-card';
import { EditorPlaceholderPicker } from '../placeholder-picker';

const sizeOptions = [
  { value: ThumbnailSize.LargeResponsive, label: '大(レスポンシブ)' },
  { value: ThumbnailSize.Large, label: '大' },
  { value: ThumbnailSize.MediumResponsive, label: '中(レスポンシブ)' },
  { value: ThumbnailSize.Medium, label: '中' },
  { value: ThumbnailSize.Small, label: '小' },
];

type ThumbnailEditorProps = {
  basePath: string;
  onRemove: () => void;
  withSortableItemHandle?: boolean;
};

export function ThumbnailEditor({
  basePath,
  onRemove,
  withSortableItemHandle,
}: ThumbnailEditorProps) {
  const { control } = useFormContext();
  const size = useWatch({ control, name: `${basePath}.size` }) ?? ThumbnailSize.LargeResponsive;
  const urlRef = useRef<HTMLInputElement>(null);

  return (
    <ComponentEditorContext.Provider value={{ basePath, onRemove }}>
      <EditorCard
        icon={ImageIcon}
        title='サムネイル'
        withSortableItemHandle={withSortableItemHandle}
        headerActions={
          <Popover>
            <PopoverTrigger
              render={<Button variant='ghost' size='icon-sm' aria-label='サムネイルの設定' />}
            >
              <SlidersHorizontalIcon />
            </PopoverTrigger>
            <PopoverContent align='end'>
              <ControlledField
                control={control}
                name={`${basePath}.size`}
                orientation='horizontal'
                align='center'
              >
                <FieldContent>
                  <ControlledFieldLabel>
                    <RulerDimensionLineIcon className='size-4 mt-0.5 text-muted-foreground' />
                    大きさ
                  </ControlledFieldLabel>
                  <ControlledFieldError />
                </FieldContent>
                <ControlledSelect value={size} items={sizeOptions}>
                  <ControlledSelectTrigger>
                    <SelectValue />
                  </ControlledSelectTrigger>
                  <SelectContent alignItemWithTrigger={false}>
                    <SelectGroup>
                      {sizeOptions.map(({ value, label }) => (
                        <SelectItem key={value} value={value}>
                          {label}
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </ControlledSelect>
              </ControlledField>
            </PopoverContent>
          </Popover>
        }
      >
        <ControlledField
          control={control}
          name={`${basePath}.media.url`}
          orientation='vertical'
          align='center'
        >
          <ControlledFieldLabel className='sr-only'>画像</ControlledFieldLabel>
          <InputGroup>
            <DebouncedUrlInput inputRef={urlRef} placeholder='URLを入力' />
            <InputGroupAddon align='inline-start'>
              <LinkIcon />
            </InputGroupAddon>
            <InputGroupAddon className='gap-0.5' align='inline-end'>
              <EditorPlaceholderPicker inputRef={urlRef} types={['url']} mode='replace' />
              <Tooltip>
                <Controller
                  control={control}
                  name={`${basePath}.spoiler`}
                  render={({ field }) => (
                    <TooltipTrigger
                      render={
                        <InputGroupButton
                          onClick={() => field.onChange(!field.value)}
                          size='icon-xs'
                          aria-label='ネタバレ添付ファイル'
                          aria-pressed={Boolean(field.value)}
                        />
                      }
                    >
                      {field.value ? <EyeOffIcon /> : <EyeIcon />}
                    </TooltipTrigger>
                  )}
                />
                <TooltipContent>ネタバレ添付ファイル</TooltipContent>
              </Tooltip>
            </InputGroupAddon>
          </InputGroup>
          <ControlledFieldError />
        </ControlledField>
      </EditorCard>
    </ComponentEditorContext.Provider>
  );
}

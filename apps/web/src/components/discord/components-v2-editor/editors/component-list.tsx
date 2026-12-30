'use client';

import { ComponentType } from 'discord-api-types/v10';
import {
  BoxIcon,
  ComponentIcon,
  ImagesIcon,
  LayoutListIcon,
  ListCollapseIcon,
  PlusIcon,
  RectangleEllipsisIcon,
  SeparatorHorizontalIcon,
  TypeIcon,
} from 'lucide-react';
import { useFieldArray, useFormContext } from 'react-hook-form';
import { Sortable, SortableItem } from '@/components/reui/sortable';
import {
  ControlledField,
  ControlledFieldError,
  ControlledFieldLabel,
} from '@/components/rhf/field';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Empty, EmptyHeader, EmptyMedia, EmptyTitle } from '@/components/ui/empty';
import { useIsComponentLimitReached } from '../context';
import { defaultComponentValues } from '../schema';
import { ComponentEditorByType } from './index';

const addableComponents = [
  { type: ComponentType.TextDisplay, icon: TypeIcon, label: 'テキスト' },
  { type: ComponentType.Section, icon: LayoutListIcon, label: 'セクション' },
  { type: ComponentType.MediaGallery, icon: ImagesIcon, label: 'ギャラリー' },
  { type: ComponentType.Separator, icon: SeparatorHorizontalIcon, label: '区切り線' },
  { type: ComponentType.ActionRow, icon: RectangleEllipsisIcon, label: 'アクション行' },
  { type: ComponentType.Collapsible, icon: ListCollapseIcon, label: '折りたたみ' },
  { type: ComponentType.Container, icon: BoxIcon, label: 'コンテナ' },
] as const;

type AddableComponentType = (typeof addableComponents)[number]['type'];

type AddComponentMenuItemsProps = {
  exclude?: AddableComponentType[];
  onAdd: (type: AddableComponentType) => void;
};

export function AddComponentMenuItems({ exclude = [], onAdd }: AddComponentMenuItemsProps) {
  return addableComponents
    .filter(({ type }) => !exclude.includes(type))
    .map(({ type, icon: Icon, label }) => (
      <DropdownMenuItem key={type} onClick={() => onAdd(type)}>
        <Icon />
        {label}
      </DropdownMenuItem>
    ));
}

type ComponentListFieldProps = Pick<AddComponentMenuItemsProps, 'exclude'> & {
  name: string;
  label: string;
};

/** 子要素を持つコンポーネント用の、並べ替え可能な要素一覧と追加メニュー */
export function ComponentListField({ name, label, exclude }: ComponentListFieldProps) {
  const { control } = useFormContext();
  const { fields, append, remove, move } = useFieldArray({ control, name });
  const isLimitReached = useIsComponentLimitReached();

  return (
    <ControlledField control={control} name={name}>
      <ControlledFieldLabel className='sr-only'>{label}</ControlledFieldLabel>
      <ControlledFieldError />
      <div className='flex flex-col gap-3'>
        {fields.length ? (
          <Sortable
            className='flex flex-col gap-3'
            value={fields.map((f) => ({ id: f.id }))}
            onValueChange={() => {}}
            getItemValue={(item) => item.id}
            onMove={({ activeIndex, overIndex }) => move(activeIndex, overIndex)}
            strategy='vertical'
          >
            {fields.map((field, index) => (
              <SortableItem key={field.id} value={field.id}>
                <ComponentEditorByType name={name} index={index} onRemove={() => remove(index)} />
              </SortableItem>
            ))}
          </Sortable>
        ) : (
          <Empty className='border border-dashed py-6'>
            <EmptyHeader>
              <EmptyMedia variant='icon'>
                <ComponentIcon />
              </EmptyMedia>
              <EmptyTitle className='text-foreground'>要素がありません</EmptyTitle>
            </EmptyHeader>
          </Empty>
        )}
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <Button
                className='sm:w-fit text-foreground'
                variant='outline'
                size='sm'
                disabled={isLimitReached}
              />
            }
          >
            <PlusIcon />
            要素を追加
          </DropdownMenuTrigger>
          <DropdownMenuContent side='bottom' align='start'>
            <AddComponentMenuItems
              exclude={exclude}
              onAdd={(type) => append(defaultComponentValues[type])}
            />
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </ControlledField>
  );
}

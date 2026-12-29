'use client';

import { ComponentType } from 'discord-api-types/v10';
import {
  ChevronsUpDownIcon,
  ListCollapseIcon,
  PanelTopOpenIcon,
  PlusIcon,
  SlidersHorizontalIcon,
} from 'lucide-react';
import { useFieldArray, useFormContext } from 'react-hook-form';
import { Sortable, SortableItem } from '@/components/reui/sortable';
import {
  ControlledField,
  ControlledFieldError,
  ControlledFieldLabel,
} from '@/components/rhf/field';
import { ControlledInput } from '@/components/rhf/input';
import { ControlledSwitch } from '@/components/rhf/switch';
import { Button } from '@/components/ui/button';
import { Empty, EmptyHeader, EmptyMedia, EmptyTitle } from '@/components/ui/empty';
import { FieldContent, FieldGroup, FieldSeparator } from '@/components/ui/field';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { ComponentEditorContext, useComponentEditorContext } from '../context';
import { EditorCard } from '../editor-card';
import { defaultCollapsibleItem } from '../schema';
import { ComponentListField } from './component-list';

type CollapsibleItemEditorProps = {
  basePath: string;
  index: number;
  onRemove: () => void;
};

function CollapsibleItemEditor({ basePath, index, onRemove }: CollapsibleItemEditorProps) {
  const { control } = useFormContext();

  return (
    <ComponentEditorContext.Provider value={{ basePath, onRemove }}>
      <EditorCard
        withSortableItemHandle
        icon={ChevronsUpDownIcon}
        title={`項目${index + 1}`}
        headerActions={
          <Popover>
            <PopoverTrigger
              render={<Button variant='ghost' size='icon-sm' aria-label='項目の設定' />}
            >
              <SlidersHorizontalIcon />
            </PopoverTrigger>
            <PopoverContent align='end'>
              <ControlledField
                control={control}
                name={`${basePath}.expanded`}
                orientation='horizontal'
              >
                <FieldContent>
                  <ControlledFieldLabel>
                    <PanelTopOpenIcon className='size-4 mt-0.5 text-muted-foreground' />
                    最初から展開する
                  </ControlledFieldLabel>
                  <ControlledFieldError />
                </FieldContent>
                <ControlledSwitch />
              </ControlledField>
            </PopoverContent>
          </Popover>
        }
      >
        <FieldGroup className='gap-5'>
          <ControlledField
            control={control}
            name={`${basePath}.label`}
            orientation='responsive'
            align='center'
          >
            <FieldContent>
              <ControlledFieldLabel>ラベル</ControlledFieldLabel>
              <ControlledFieldError />
            </FieldContent>
            <ControlledInput
              className='@2xl/field-group:w-xs @2xl/field-group:min-w-xs'
              placeholder='ラベルを入力'
              maxLength={100}
            />
          </ControlledField>
          <ControlledField
            control={control}
            name={`${basePath}.description`}
            orientation='responsive'
            align='center'
          >
            <FieldContent>
              <ControlledFieldLabel>説明</ControlledFieldLabel>
              <ControlledFieldError />
            </FieldContent>
            <ControlledInput
              className='@2xl/field-group:w-xs @2xl/field-group:min-w-xs'
              placeholder='説明を入力(任意)'
              maxLength={100}
            />
          </ControlledField>
          <FieldSeparator />
          <ComponentListField
            name={`${basePath}.components`}
            label='項目内の要素'
            exclude={[ComponentType.Collapsible, ComponentType.Container]}
          />
        </FieldGroup>
      </EditorCard>
    </ComponentEditorContext.Provider>
  );
}

export function CollapsibleEditor() {
  const { control } = useFormContext();
  const { basePath } = useComponentEditorContext();
  const name = `${basePath}.items`;
  const { fields, append, remove, move } = useFieldArray({ control, name });

  return (
    <EditorCard withSortableItemHandle icon={ListCollapseIcon} title='折りたたみ'>
      <ControlledField control={control} name={name}>
        <ControlledFieldLabel className='sr-only'>折りたたみの項目</ControlledFieldLabel>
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
                  <CollapsibleItemEditor
                    basePath={`${name}.${index}`}
                    index={index}
                    onRemove={() => remove(index)}
                  />
                </SortableItem>
              ))}
            </Sortable>
          ) : (
            <Empty className='border border-dashed py-6'>
              <EmptyHeader>
                <EmptyMedia variant='icon'>
                  <ListCollapseIcon />
                </EmptyMedia>
                <EmptyTitle className='text-foreground'>項目がありません</EmptyTitle>
              </EmptyHeader>
            </Empty>
          )}
          <Button
            className='sm:w-fit text-foreground'
            onClick={() => append(defaultCollapsibleItem)}
            variant='outline'
            size='sm'
            disabled={fields.length >= 10}
          >
            <PlusIcon />
            項目を追加
          </Button>
        </div>
      </ControlledField>
    </EditorCard>
  );
}

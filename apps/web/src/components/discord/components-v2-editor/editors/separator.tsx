'use client';

import { SeparatorSpacingSize } from 'discord-api-types/v10';
import {
  EyeIcon,
  RulerDimensionLineIcon,
  SeparatorHorizontalIcon,
  SlidersHorizontalIcon,
} from 'lucide-react';
import { useFormContext } from 'react-hook-form';
import {
  ControlledField,
  ControlledFieldError,
  ControlledFieldLabel,
} from '@/components/rhf/field';
import { ControlledSwitch } from '@/components/rhf/switch';
import { ControlledTabs } from '@/components/rhf/tabs';
import { Button } from '@/components/ui/button';
import { FieldContent, FieldGroup } from '@/components/ui/field';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Separator } from '@/components/ui/separator';
import { TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useComponentEditorContext } from '../context';
import { EditorCard } from '../editor-card';

export function SeparatorEditor() {
  const { control } = useFormContext();
  const { basePath } = useComponentEditorContext();

  return (
    <EditorCard
      withSortableItemHandle
      headerActions={
        <Popover>
          <PopoverTrigger render={<Button variant='ghost' size='icon-sm' />}>
            <SlidersHorizontalIcon />
          </PopoverTrigger>
          <PopoverContent align='end'>
            <FieldGroup className='gap-5'>
              <ControlledField
                control={control}
                name={`${basePath}.spacing`}
                orientation='horizontal'
                align='center'
              >
                <FieldContent>
                  <ControlledFieldLabel>
                    <RulerDimensionLineIcon className='size-4 mt-0.5 text-muted-foreground' />
                    間隔の大きさ
                  </ControlledFieldLabel>
                  <ControlledFieldError />
                </FieldContent>
                <ControlledTabs>
                  <TabsList>
                    <TabsTrigger value={SeparatorSpacingSize.Small}>小</TabsTrigger>
                    <TabsTrigger value={SeparatorSpacingSize.Large}>大</TabsTrigger>
                  </TabsList>
                </ControlledTabs>
              </ControlledField>
              <Separator />
              <ControlledField
                control={control}
                name={`${basePath}.divider`}
                orientation='horizontal'
              >
                <FieldContent>
                  <ControlledFieldLabel>
                    <EyeIcon className='size-4 mt-0.5 text-muted-foreground' />
                    線を表示する
                  </ControlledFieldLabel>
                  <ControlledFieldError />
                </FieldContent>
                <ControlledSwitch />
              </ControlledField>
            </FieldGroup>
          </PopoverContent>
        </Popover>
      }
      icon={SeparatorHorizontalIcon}
      title='区切り線'
    />
  );

  return <EditorCard icon={SeparatorHorizontalIcon} title='区切り線' />;
}

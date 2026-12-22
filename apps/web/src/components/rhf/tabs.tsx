'use client';

import type { ComponentProps } from 'react';
import { Tabs } from '../ui/tabs';
import { useControlledField } from './field';

export function ControlledTabs(props: ComponentProps<typeof Tabs>) {
  const { field } = useControlledField();
  return <Tabs value={field.value} onValueChange={field.onChange} {...props} />;
}

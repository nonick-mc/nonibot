'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import type { InternalApiChannel, InternalApiRole } from '@repo/shared/types';
import { ChannelType } from 'discord-api-types/v10';
import { SaveIcon } from 'lucide-react';
import { useParams } from 'next/navigation';
import { FormProvider, useForm, useFormState, Watch } from 'react-hook-form';
import { toast } from 'sonner';
import type { z } from 'zod';
import { FormDevTool } from '@/components/form';
import { ControlledChannelSelect } from '@/components/rhf/channel-select';
import {
  ControlledField,
  ControlledFieldError,
  ControlledFieldLabel,
} from '@/components/rhf/field';
import { ControlledRoleSelect } from '@/components/rhf/role-select';
import { ControlledSwitch } from '@/components/rhf/switch';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { FieldContent, FieldDescription, FieldGroup, FieldSeparator } from '@/components/ui/field';
import { Spinner } from '@/components/ui/spinner';
import type { updateSettingAction } from './ban/action';
import type { formSchema } from './ban/schema';

/** 6種類のログ設定はスキーマの形が同じなので、BANログの型を代表として使う */
export type LogFormSchema = typeof formSchema;
export type LogSettingAction = typeof updateSettingAction;
export type LogFormValues = z.output<LogFormSchema>;

export type LogItemConfig = {
  title: string;
  description: string;
  /** 対象外ロールの説明に使う、ログに記録される操作の名前 */
  ignoreTarget: string;
  schema: LogFormSchema;
  action: LogSettingAction;
};

type SettingDialogProps = {
  item: LogItemConfig;
  open: boolean;
  onClose: () => void;
  channels: InternalApiChannel[];
  roles: InternalApiRole[];
  defaultValues?: LogFormValues;
};

export function SettingDialog({
  item,
  open,
  onClose,
  channels,
  roles,
  defaultValues,
}: SettingDialogProps) {
  const { guildId }: { guildId: string } = useParams();

  const form = useForm({
    resolver: zodResolver(item.schema),
    defaultValues,
  });
  const { isDirty, isSubmitting } = useFormState({ control: form.control });

  async function onSubmit(values: LogFormValues) {
    const res = await item.action(guildId, values);
    if (res.serverError || res.validationErrors) {
      return toast.error('設定の更新中に問題が発生しました。時間をおいて再度お試しください。');
    }
    onClose();
  }

  // 保存中は閉じない
  function handleOpenChange(next: boolean) {
    if (next || isSubmitting) return;
    onClose();
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className='max-h-[calc(100dvh-2rem)] overflow-y-auto sm:max-w-lg'>
        <DialogHeader>
          <DialogTitle>{item.title}ログの設定</DialogTitle>
          <DialogDescription>{item.description}</DialogDescription>
        </DialogHeader>
        <FormProvider {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className='flex flex-col gap-6'>
            <Card>
              <CardContent>
                <FieldGroup>
                  <ControlledField control={form.control} name='enabled' orientation='horizontal'>
                    <FieldContent>
                      <ControlledFieldLabel>{item.title}ログを有効にする</ControlledFieldLabel>
                      <ControlledFieldError />
                    </FieldContent>
                    <ControlledSwitch />
                  </ControlledField>
                </FieldGroup>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>全般設定</CardTitle>
              </CardHeader>
              <CardContent>
                <FieldGroup>
                  <Watch
                    control={form.control}
                    name='enabled'
                    render={(enabled) => (
                      <>
                        <ControlledField control={form.control} name='channel' disabled={!enabled}>
                          <FieldContent>
                            <ControlledFieldLabel>ログを送信するチャンネル</ControlledFieldLabel>
                            <ControlledFieldError />
                          </FieldContent>
                          <ControlledChannelSelect
                            items={channels}
                            includeTypes={[ChannelType.GuildText]}
                          />
                        </ControlledField>
                        <FieldSeparator />
                        <ControlledField
                          control={form.control}
                          name='ignoreRoles'
                          disabled={!enabled}
                        >
                          <FieldContent>
                            <ControlledFieldLabel>ログの対象外にするロール</ControlledFieldLabel>
                            <FieldDescription>
                              ロールを所持しているメンバーが行った{item.ignoreTarget}
                              のログは送信されないようになります。（最大10個まで）
                            </FieldDescription>
                            <ControlledFieldError />
                          </FieldContent>
                          <ControlledRoleSelect items={roles} multiple />
                        </ControlledField>
                      </>
                    )}
                  />
                </FieldGroup>
              </CardContent>
            </Card>
            <DialogFooter>
              <Button type='button' variant='outline' onClick={onClose} disabled={isSubmitting}>
                キャンセル
              </Button>
              <Button type='submit' disabled={!isDirty || isSubmitting}>
                {isSubmitting ? <Spinner /> : <SaveIcon />}
                保存
              </Button>
            </DialogFooter>
          </form>
          <FormDevTool />
        </FormProvider>
      </DialogContent>
    </Dialog>
  );
}

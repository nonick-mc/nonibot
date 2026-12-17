'use client';

import type { InternalApiChannel, InternalApiRole } from '@repo/shared/types';
import {
  BanIcon,
  ClockIcon,
  LogOutIcon,
  type LucideIcon,
  SettingsIcon,
  SquarePenIcon,
  TagIcon,
  Trash2Icon,
  Volume2Icon,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useDialogState } from '@/hooks/use-dialog-state';
import { cn } from '@/lib/utils';
import { updateSettingAction as updateBanAction } from './ban/action';
import { formSchema as banFormSchema } from './ban/schema';
import { updateSettingAction as updateKickAction } from './kick/action';
import { formSchema as kickFormSchema } from './kick/schema';
import { updateSettingAction as updateMessageDeleteAction } from './message-delete/action';
import { formSchema as messageDeleteFormSchema } from './message-delete/schema';
import { updateSettingAction as updateMessageEditAction } from './message-edit/action';
import { formSchema as messageEditFormSchema } from './message-edit/schema';
import { updateSettingAction as updateRoleAction } from './role/action';
import { formSchema as roleFormSchema } from './role/schema';
import { type LogFormValues, type LogItemConfig, SettingDialog } from './setting-dialog';
import { updateSettingAction as updateTimeoutAction } from './timeout/action';
import { formSchema as timeoutFormSchema } from './timeout/schema';
import { updateSettingAction as updateVoiceAction } from './voice/action';
import { formSchema as voiceFormSchema } from './voice/schema';

type Key = 'timeout' | 'kick' | 'ban' | 'role' | 'voice' | 'message-delete' | 'message-edit';

const items: (LogItemConfig & { key: Key; icon: LucideIcon })[] = [
  {
    key: 'timeout',
    title: 'タイムアウト',
    icon: ClockIcon,
    description:
      'メンバーをタイムアウトしたり、タイムアウトを手動で解除したりした際にログを送信します。',
    ignoreTarget: 'タイムアウト',
    schema: timeoutFormSchema,
    action: updateTimeoutAction,
  },
  {
    key: 'kick',
    title: 'キック',
    icon: LogOutIcon,
    description: 'メンバーがキックされた際にログを送信します。',
    ignoreTarget: 'キック',
    schema: kickFormSchema,
    action: updateKickAction,
  },
  {
    key: 'ban',
    title: 'BAN',
    icon: BanIcon,
    description: 'メンバーがBANされたり、BANを解除された際にログを送信します。',
    ignoreTarget: 'BAN',
    schema: banFormSchema,
    action: updateBanAction,
  },
  {
    key: 'role',
    title: 'ロール',
    icon: TagIcon,
    description: 'メンバーにロールが付与されたり、剥奪されたりした際にログを送信します。',
    ignoreTarget: 'ロールの付与や剥奪',
    schema: roleFormSchema,
    action: updateRoleAction,
  },
  {
    key: 'voice',
    title: 'ボイスチャット',
    icon: Volume2Icon,
    description: 'ボイスチャットの入室や退室、移動があった際にログを送信します。',
    ignoreTarget: 'ボイスチャットの入室や退室、移動',
    schema: voiceFormSchema,
    action: updateVoiceAction,
  },
  {
    key: 'message-delete',
    title: 'メッセージ削除',
    icon: Trash2Icon,
    description: 'メッセージが削除された際にログを送信します。',
    ignoreTarget: 'メッセージ削除',
    schema: messageDeleteFormSchema,
    action: updateMessageDeleteAction,
  },
  {
    key: 'message-edit',
    title: 'メッセージ編集',
    icon: SquarePenIcon,
    description: 'メッセージが編集された際にログを送信します。',
    ignoreTarget: 'メッセージ編集',
    schema: messageEditFormSchema,
    action: updateMessageEditAction,
  },
];

type LogGridProps = {
  channels: InternalApiChannel[];
  roles: InternalApiRole[];
  defaultValues: Partial<Record<Key, LogFormValues>>;
};

export function LogGrid({ channels, roles, defaultValues }: LogGridProps) {
  const editing = useDialogState<Key>();
  const editingItem = items.find((item) => item.key === editing.value);

  return (
    <>
      <div className='grid auto-rows-fr grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3'>
        {items.map(({ key, title, description, icon: Icon }) => {
          const setting = defaultValues[key];

          return (
            <Card key={key} size='sm' className='min-w-0'>
              <CardHeader>
                <CardTitle className='flex items-center gap-2'>
                  <Icon className='mt-0.5 size-4 shrink-0 text-muted-foreground' />
                  {title}
                </CardTitle>
                <CardDescription>{description}</CardDescription>
              </CardHeader>
              <CardContent className='mt-auto flex flex-col gap-3'>
                <div className='flex items-center justify-between'>
                  <span className='flex items-center gap-1.5 text-sm text-muted-foreground'>
                    <span
                      className={cn(
                        'mt-0.5 size-2 rounded-full',
                        setting?.enabled ? 'bg-success' : 'bg-muted-foreground/40',
                      )}
                    />
                    {setting?.enabled ? '有効' : '無効'}
                  </span>
                  <Button variant='outline' size='sm' onClick={() => editing.show(key)}>
                    <SettingsIcon className='mt-0.5' />
                    設定
                  </Button>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {editingItem && (
        <SettingDialog
          key={editing.key}
          item={editingItem}
          open={editing.props.open}
          onClose={editing.close}
          channels={channels}
          roles={roles}
          defaultValues={defaultValues[editingItem.key]}
        />
      )}
    </>
  );
}

'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import type { InternalApiChannel } from '@repo/shared/types';
import { ChannelType } from 'discord-api-types/v10';
import { HashIcon, PinIcon, PinOffIcon } from 'lucide-react';
import { useParams } from 'next/navigation';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import type { z } from 'zod';
import { ControlledChannelSelect } from '@/components/rhf/channel-select';
import {
  ControlledField,
  ControlledFieldError,
  ControlledFieldLabel,
} from '@/components/rhf/field';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Separator } from '@/components/ui/separator';
import { Spinner } from '@/components/ui/spinner';
import { pinSavedMessage, unpinSavedMessage } from './action';
import { maxPinsPerMessage, pinRequiredPermissions, sendSavedFormSchema } from './schema';

const formSchema = sendSavedFormSchema.omit({ id: true });

export type MessagePin = { channelId: string; customMessageId: string };

type PinDialogProps = {
  id: string;
  name: string;
  pins: MessagePin[];
  channels: InternalApiChannel[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export function PinDialog({ id, name, pins, channels, open, onOpenChange }: PinDialogProps) {
  const ownPins = pins.filter((pin) => pin.customMessageId === id);
  const remaining = Math.max(maxPinsPerMessage - ownPins.length, 0);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>メッセージを固定</DialogTitle>
          <DialogDescription>
            「{name}
            」をチャンネルに送信し、常にチャンネルの一番下に表示されるようにします。
          </DialogDescription>
        </DialogHeader>
        {ownPins.length > 0 && (
          <>
            <div className='flex flex-col gap-2'>
              <p className='text-sm font-medium'>固定中のチャンネル（残り{remaining}件）</p>
              <ul className='flex max-h-48 flex-col gap-2 overflow-y-auto no-scrollbar scroll-fade-y p-0.5'>
                {ownPins.map(({ channelId }) => (
                  <PinnedChannel
                    key={channelId}
                    id={id}
                    channelId={channelId}
                    channelName={channels.find((ch) => ch.id === channelId)?.name}
                  />
                ))}
              </ul>
            </div>
            <Separator />
          </>
        )}
        <PinForm id={id} pins={pins} channels={channels} disabled={remaining === 0} />
      </DialogContent>
    </Dialog>
  );
}

type PinnedChannelProps = { id: string; channelId: string; channelName?: string };

function PinnedChannel({ id, channelId, channelName = '不明なチャンネル' }: PinnedChannelProps) {
  const { guildId } = useParams<{ guildId: string }>();
  const [isLoading, setIsLoading] = useState(false);

  async function onUnpin() {
    setIsLoading(true);
    // 通信エラーなどの例外もエラーとして扱う
    const res = await unpinSavedMessage
      .bind(
        null,
        guildId,
      )({ id, channelId })
      .catch(() => undefined);
    setIsLoading(false);
    if (!res || res.serverError || res.validationErrors) {
      return toast.error(res?.serverError ?? '固定の解除中に問題が発生しました。');
    }
    toast.success('メッセージの固定を解除しました。');
  }

  return (
    <li>
      <Card className='text-sm bg-background/50 p-0'>
        <CardContent className='p-2 px-4 flex items-center gap-2'>
          <HashIcon className='mt-0.5 size-4 shrink-0 text-muted-foreground' />
          <span className='flex-1 truncate'>{channelName}</span>
          <Button
            variant='outline'
            size='sm'
            aria-label={`${channelName}の固定を解除`}
            disabled={isLoading}
            onClick={onUnpin}
          >
            {isLoading ? <Spinner /> : <PinOffIcon />}
            解除
          </Button>
        </CardContent>
      </Card>
    </li>
  );
}

function PinForm({
  id,
  pins,
  channels,
  disabled,
}: Pick<PinDialogProps, 'id' | 'pins' | 'channels'> & { disabled: boolean }) {
  const { guildId } = useParams<{ guildId: string }>();
  const form = useForm({ resolver: zodResolver(formSchema), defaultValues: { channelId: '' } });
  const { isSubmitting } = form.formState;

  async function onSubmit(values: z.infer<typeof formSchema>) {
    // 通信エラーなどの例外もエラーとして扱う
    const res = await pinSavedMessage
      .bind(
        null,
        guildId,
      )({ id, ...values })
      .catch(() => undefined);
    if (!res || res.serverError || res.validationErrors) {
      return toast.error(res?.serverError ?? 'メッセージの固定中に問題が発生しました。');
    }
    toast.success('メッセージを固定しました。');
    form.reset();
  }

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className='flex flex-col gap-6'>
      <ControlledField control={form.control} name='channelId'>
        <ControlledFieldLabel>固定するチャンネル</ControlledFieldLabel>
        <ControlledChannelSelect
          items={channels}
          includeTypes={[ChannelType.GuildText]}
          requirePermissions={pinRequiredPermissions}
          disabled={disabled || isSubmitting}
          disabledItemFilter={(ch) => pins.some((pin) => pin.channelId === ch.id)}
        />
        <ControlledFieldError />
      </ControlledField>
      <DialogFooter>
        <DialogClose render={<Button variant='outline' />} disabled={isSubmitting}>
          閉じる
        </DialogClose>
        <Button type='submit' disabled={disabled || isSubmitting}>
          {isSubmitting ? <Spinner /> : <PinIcon />}
          固定
        </Button>
      </DialogFooter>
    </form>
  );
}

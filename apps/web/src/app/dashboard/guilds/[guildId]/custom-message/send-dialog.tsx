'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import type { InternalApiChannel } from '@repo/shared/types';
import { ChannelType, PermissionFlagsBits } from 'discord-api-types/v10';
import { SendIcon } from 'lucide-react';
import { useParams } from 'next/navigation';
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
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Spinner } from '@/components/ui/spinner';
import { sendSavedMessage } from './action';
import { sendSavedFormSchema } from './schema';

const formSchema = sendSavedFormSchema.omit({ id: true });

type SendDialogProps = {
  id: string;
  name: string;
  channels: InternalApiChannel[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export function SendDialog({ id, name, channels, open, onOpenChange }: SendDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>メッセージの送信</DialogTitle>
          <DialogDescription>「{name}」をチャンネルに送信します。</DialogDescription>
        </DialogHeader>
        <SendForm id={id} channels={channels} onDone={() => onOpenChange(false)} />
      </DialogContent>
    </Dialog>
  );
}

function SendForm({
  id,
  channels,
  onDone,
}: Pick<SendDialogProps, 'id' | 'channels'> & { onDone: () => void }) {
  const { guildId } = useParams<{ guildId: string }>();
  const form = useForm({ resolver: zodResolver(formSchema), defaultValues: { channelId: '' } });
  const { isSubmitting } = form.formState;

  async function onSubmit(values: z.infer<typeof formSchema>) {
    // 通信エラーなどの例外もエラーとして扱う
    const res = await sendSavedMessage
      .bind(
        null,
        guildId,
      )({ id, ...values })
      .catch(() => undefined);
    if (!res || res.serverError || res.validationErrors) {
      return toast.error(res?.serverError ?? 'メッセージの送信中に問題が発生しました。');
    }
    toast.success('メッセージを送信しました。');
    onDone();
  }

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className='flex flex-col gap-6'>
      <ControlledField control={form.control} name='channelId'>
        <ControlledFieldLabel>送信先のチャンネル</ControlledFieldLabel>
        <ControlledChannelSelect
          items={channels}
          includeTypes={[ChannelType.GuildText, ChannelType.GuildAnnouncement]}
          requirePermissions={[PermissionFlagsBits.SendMessages]}
        />
        <ControlledFieldError />
      </ControlledField>
      <DialogFooter>
        <DialogClose render={<Button variant='outline' />} disabled={isSubmitting}>
          キャンセル
        </DialogClose>
        <Button type='submit' disabled={isSubmitting}>
          {isSubmitting ? <Spinner /> : <SendIcon />}
          送信
        </Button>
      </DialogFooter>
    </form>
  );
}

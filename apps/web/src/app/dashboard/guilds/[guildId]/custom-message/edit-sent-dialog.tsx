'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { PencilIcon } from 'lucide-react';
import { useParams } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import type { z } from 'zod';
import {
  ControlledField,
  ControlledFieldError,
  ControlledFieldLabel,
} from '@/components/rhf/field';
import { ControlledInput } from '@/components/rhf/input';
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
import { editSentMessage } from './action';
import { editSentFormSchema } from './schema';

const formSchema = editSentFormSchema.omit({ id: true });

type EditSentDialogProps = {
  id: string;
  name: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export function EditSentDialog({ id, name, open, onOpenChange }: EditSentDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>送信済みのメッセージを編集</DialogTitle>
          <DialogDescription>
            nonibotが送信したメッセージを「{name}」の内容に置き換えます。この操作は元に戻せません。
          </DialogDescription>
        </DialogHeader>
        <EditSentForm id={id} onDone={() => onOpenChange(false)} />
      </DialogContent>
    </Dialog>
  );
}

function EditSentForm({ id, onDone }: Pick<EditSentDialogProps, 'id'> & { onDone: () => void }) {
  const { guildId } = useParams<{ guildId: string }>();
  const form = useForm({ resolver: zodResolver(formSchema), defaultValues: { url: '' } });
  const { isSubmitting } = form.formState;

  async function onSubmit(values: z.infer<typeof formSchema>) {
    // 通信エラーなどの例外もエラーとして扱う
    const res = await editSentMessage
      .bind(
        null,
        guildId,
      )({ id, ...values })
      .catch(() => undefined);
    if (!res || res.serverError || res.validationErrors) {
      return toast.error(res?.serverError ?? 'メッセージの編集中に問題が発生しました。');
    }
    toast.success('メッセージを編集しました。');
    onDone();
  }

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className='flex flex-col gap-6'>
      <ControlledField control={form.control} name='url'>
        <ControlledFieldLabel>メッセージのURL</ControlledFieldLabel>
        <ControlledInput placeholder='https://discord.com/channels/...' />
        <ControlledFieldError />
      </ControlledField>
      <DialogFooter>
        <DialogClose render={<Button variant='outline' />} disabled={isSubmitting}>
          キャンセル
        </DialogClose>
        <Button type='submit' disabled={isSubmitting}>
          {isSubmitting ? <Spinner /> : <PencilIcon />}
          編集
        </Button>
      </DialogFooter>
    </form>
  );
}

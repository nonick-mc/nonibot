'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { SaveIcon } from 'lucide-react';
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
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Spinner } from '@/components/ui/spinner';
import { updateCustomMessage } from './action';
import { editorFormSchema } from './schema';

const formSchema = editorFormSchema.pick({ name: true });

type RenameDialogProps = {
  id: string;
  name: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export function RenameDialog({ id, name, open, onOpenChange }: RenameDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>名前を変更</DialogTitle>
        </DialogHeader>
        <RenameForm id={id} name={name} onSaved={() => onOpenChange(false)} />
      </DialogContent>
    </Dialog>
  );
}

function RenameForm({
  id,
  name,
  onSaved,
}: Pick<RenameDialogProps, 'id' | 'name'> & { onSaved: () => void }) {
  const { guildId } = useParams<{ guildId: string }>();
  const form = useForm({ resolver: zodResolver(formSchema), defaultValues: { name } });
  const { isSubmitting } = form.formState;

  async function onSubmit(values: z.infer<typeof formSchema>) {
    const res = await updateCustomMessage
      .bind(
        null,
        guildId,
      )({ id, ...values })
      .catch(() => undefined);
    if (!res || res.serverError || res.validationErrors) {
      return toast.error(res?.serverError ?? '名前の変更中に問題が発生しました。');
    }
    toast.success('名前を変更しました。');
    onSaved();
  }

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className='flex flex-col gap-6'>
      <ControlledField control={form.control} name='name'>
        <ControlledFieldLabel>メッセージの名前</ControlledFieldLabel>
        <ControlledInput maxLength={50} placeholder='メッセージの名前を入力' />
        <ControlledFieldError />
      </ControlledField>
      <DialogFooter>
        <DialogClose render={<Button variant='outline' />} disabled={isSubmitting}>
          キャンセル
        </DialogClose>
        <Button type='submit' disabled={isSubmitting}>
          {isSubmitting ? <Spinner /> : <SaveIcon />}
          保存
        </Button>
      </DialogFooter>
    </form>
  );
}

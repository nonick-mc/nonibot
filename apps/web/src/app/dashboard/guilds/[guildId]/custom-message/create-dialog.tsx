'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useParams } from 'next/navigation';
import { type ComponentProps, useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import type { z } from 'zod';
import type { MessageResources } from '@/components/discord/resources';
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
  DialogTrigger,
} from '@/components/ui/dialog';
import { Spinner } from '@/components/ui/spinner';
import { uniqueName } from '@/lib/unique-name';
import { createCustomMessage } from './action';
import { type EditableMessage, EditDialog } from './edit-dialog';
import { createFormSchema } from './schema';

type CreateDialogProps = {
  children: ComponentProps<typeof DialogTrigger>['render'];
  names: string[];
  resources: MessageResources;
};

export function CreateDialog({ children, names, resources }: CreateDialogProps) {
  const [open, setOpen] = useState(false);
  const [created, setCreated] = useState<EditableMessage>();
  const [editOpen, setEditOpen] = useState(false);

  return (
    <>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger render={children} />
        <DialogContent>
          <DialogHeader>
            <DialogTitle>メッセージを作成</DialogTitle>
          </DialogHeader>
          <CreateForm
            names={names}
            onCreated={(message) => {
              setCreated(message);
              setOpen(false);
              setEditOpen(true);
            }}
          />
        </DialogContent>
      </Dialog>
      {created && (
        <EditDialog
          message={created}
          resources={resources}
          open={editOpen}
          onOpenChange={setEditOpen}
        />
      )}
    </>
  );
}

function CreateForm({
  names,
  onCreated,
}: Pick<CreateDialogProps, 'names'> & { onCreated: (message: EditableMessage) => void }) {
  const { guildId } = useParams<{ guildId: string }>();
  const form = useForm({
    resolver: zodResolver(createFormSchema),
    defaultValues: { name: uniqueName('無題のメッセージ', names) },
  });
  const { isSubmitting } = form.formState;

  async function onSubmit(values: z.infer<typeof createFormSchema>) {
    // 通信エラーなどの例外もエラーとして扱う
    const res = await createCustomMessage
      .bind(
        null,
        guildId,
      )(values)
      .catch(() => undefined);
    if (!res?.data) {
      return toast.error(res?.serverError ?? 'メッセージの作成中に問題が発生しました。');
    }
    toast.success('メッセージを作成しました。');
    onCreated(res.data as EditableMessage);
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
          {isSubmitting && <Spinner />}
          作成
        </Button>
      </DialogFooter>
    </form>
  );
}

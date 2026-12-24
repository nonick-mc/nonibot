'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { SaveIcon } from 'lucide-react';
import { useParams } from 'next/navigation';
import { FormProvider, useForm } from 'react-hook-form';
import { toast } from 'sonner';
import type { z } from 'zod';
import { ComponentsV2EditorPanel } from '@/components/discord/components-v2-editor/panel';
import type { MessageResources } from '@/components/discord/resources';
import { FormDevTool } from '@/components/form';
import {
  ControlledField,
  ControlledFieldError,
  ControlledFieldLabel,
  ControlledFieldProvider,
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

export type EditableMessage = { id: string } & z.input<typeof editorFormSchema>;

type EditDialogProps = {
  message: EditableMessage;
  resources: MessageResources;
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export function EditDialog({ message, resources, open, onOpenChange }: EditDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className='flex flex-col max-h-[97vh] h-full sm:max-w-[min(80rem,calc(100%-2rem))]'>
        <DialogHeader>
          <DialogTitle>メッセージを編集</DialogTitle>
        </DialogHeader>
        {/* 閉じるとアンマウントされるため、開くたびに保存済みの値から始まる */}
        <EditForm message={message} resources={resources} onSaved={() => onOpenChange(false)} />
      </DialogContent>
    </Dialog>
  );
}

function EditForm({
  message,
  resources,
  onSaved,
}: Pick<EditDialogProps, 'message' | 'resources'> & { onSaved: () => void }) {
  const { guildId } = useParams<{ guildId: string }>();
  const form = useForm({
    resolver: zodResolver(editorFormSchema),
    defaultValues: { name: message.name, components: message.components },
  });
  const { isSubmitting } = form.formState;

  async function onSubmit(values: z.infer<typeof editorFormSchema>) {
    // 通信エラーなどの例外もエラーとして扱う
    const res = await updateCustomMessage
      .bind(
        null,
        guildId,
      )({ id: message.id, ...values })
      .catch(() => undefined);
    if (!res || res.serverError || res.validationErrors) {
      return toast.error(res?.serverError ?? 'メッセージの更新中に問題が発生しました。');
    }
    toast.success('メッセージを更新しました。');
    onSaved();
  }

  return (
    <FormProvider {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className='flex flex-1 flex-col gap-4 min-h-0'>
        <FormDevTool />
        <ControlledField control={form.control} name='name'>
          <ControlledFieldLabel>メッセージの名前</ControlledFieldLabel>
          <ControlledInput maxLength={50} placeholder='メッセージの名前を入力' />
          <ControlledFieldError />
        </ControlledField>
        <ControlledFieldProvider control={form.control} name='components'>
          <ControlledFieldError />
        </ControlledFieldProvider>
        <ComponentsV2EditorPanel
          resources={resources}
          footer={(addMenu) => (
            <DialogFooter className='flex-col gap-2 sm:flex-row sm:items-center sm:justify-between'>
              {addMenu}
              <div className='flex gap-2'>
                <DialogClose
                  render={<Button className='max-sm:flex-1' variant='outline' />}
                  disabled={isSubmitting}
                >
                  キャンセル
                </DialogClose>
                <Button type='submit' className='max-sm:flex-1' disabled={isSubmitting}>
                  {isSubmitting ? <Spinner /> : <SaveIcon />}
                  保存
                </Button>
              </div>
            </DialogFooter>
          )}
        />
      </form>
    </FormProvider>
  );
}

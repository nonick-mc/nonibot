'use client';

import { Trash2Icon, TriangleAlertIcon } from 'lucide-react';
import { useParams } from 'next/navigation';
import { useState } from 'react';
import { toast } from 'sonner';
import { Alert, AlertDescription, AlertTitle } from '@/components/reui/alert';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Spinner } from '@/components/ui/spinner';
import { deleteSavedMessageAction } from './action';

type DeleteDialogProps = {
  id: string;
  name: string;
  pinned: boolean;
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export function DeleteDialog({ id, name, pinned, open, onOpenChange }: DeleteDialogProps) {
  const { guildId } = useParams<{ guildId: string }>();
  const [isLoading, setIsLoading] = useState(false);

  async function onDelete() {
    const bindDeleteSavedMessageAction = deleteSavedMessageAction.bind(null, guildId);
    setIsLoading(true);
    // 通信エラーなどの例外もエラーとして扱う
    const res = await bindDeleteSavedMessageAction({ id }).catch(() => undefined);
    if (!res || res.serverError || res.validationErrors) {
      setIsLoading(false);
      return toast.error(res?.serverError ?? 'メッセージの削除中に問題が発生しました。');
    }
    toast.success('保存したメッセージを削除しました。');
    onOpenChange(false);
  }

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>保存済みのメッセージを削除しますか？</AlertDialogTitle>
          <AlertDialogDescription>
            メッセージ<span className='font-bold'>「{name}」</span>
            を削除しますか？この操作は元に戻せません。（送信済みのメッセージは削除されません）
          </AlertDialogDescription>
        </AlertDialogHeader>
        {pinned && (
          <Alert variant='warning'>
            <TriangleAlertIcon />
            <AlertTitle>このメッセージは固定中です</AlertTitle>
            <AlertDescription>
              削除すると、このメッセージに設定していたメッセージの固定は全て解除されます。
            </AlertDescription>
          </Alert>
        )}
        <AlertDialogFooter>
          <AlertDialogCancel disabled={isLoading}>キャンセル</AlertDialogCancel>
          <AlertDialogAction onClick={onDelete} variant='destructive' disabled={isLoading}>
            {isLoading ? <Spinner className='mt-0.5' /> : <Trash2Icon className='mt-0.5' />}
            削除
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

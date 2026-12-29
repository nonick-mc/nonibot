'use client';

import type { InternalApiChannel } from '@repo/shared/types';
import { PencilIcon, SendIcon, SquareMousePointerIcon } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { EditSentDialog } from './edit-sent-dialog';
import { SendDialog } from './send-dialog';

type UseMenuProps = {
  message: { id: string; name: string };
  channels: InternalApiChannel[];
};

export function UseMenu({ message: { id, name }, channels }: UseMenuProps) {
  const [sendOpen, setSendOpen] = useState(false);
  const [editSentOpen, setEditSentOpen] = useState(false);

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger render={<Button className='flex-1' />}>
          <SquareMousePointerIcon className='mt-0.5' />
          メッセージを使用
        </DropdownMenuTrigger>
        <DropdownMenuContent align='end' className='w-auto'>
          <DropdownMenuItem onClick={() => setSendOpen(true)}>
            <SendIcon className='mt-0.5' />
            メッセージの送信
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => setEditSentOpen(true)}>
            <PencilIcon className='mt-0.5' />
            送信済みのメッセージを編集
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <SendDialog
        id={id}
        name={name}
        channels={channels}
        open={sendOpen}
        onOpenChange={setSendOpen}
      />
      <EditSentDialog id={id} name={name} open={editSentOpen} onOpenChange={setEditSentOpen} />
    </>
  );
}

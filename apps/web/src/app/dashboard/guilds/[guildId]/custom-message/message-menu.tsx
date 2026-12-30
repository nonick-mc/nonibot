'use client';

import { EllipsisIcon, TextCursorInputIcon, Trash2Icon } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { DeleteDialog } from './delete-dialog';
import { RenameDialog } from './rename-dialog';

type MessageMenuProps = {
  id: string;
  name: string;
  pinned: boolean;
};

export function MessageMenu({ id, name, pinned }: MessageMenuProps) {
  const [renameOpen, setRenameOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <Button
              variant='ghost'
              size='icon'
              className='relative'
              aria-label={`${name}のメニュー`}
            />
          }
        >
          <EllipsisIcon />
        </DropdownMenuTrigger>
        <DropdownMenuContent align='end'>
          <DropdownMenuItem onClick={() => setRenameOpen(true)}>
            <TextCursorInputIcon />
            名前を変更
          </DropdownMenuItem>
          <DropdownMenuItem variant='destructive' onClick={() => setDeleteOpen(true)}>
            <Trash2Icon />
            削除
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <RenameDialog id={id} name={name} open={renameOpen} onOpenChange={setRenameOpen} />
      <DeleteDialog
        id={id}
        name={name}
        pinned={pinned}
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
      />
    </>
  );
}

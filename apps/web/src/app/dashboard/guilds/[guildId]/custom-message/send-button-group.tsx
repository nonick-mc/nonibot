'use client';

import type { InternalApiChannel } from '@repo/shared/types';
import { ChevronDownIcon, PencilIcon, PinIcon, SendIcon } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { ButtonGroup, ButtonGroupSeparator } from '@/components/ui/button-group';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { EditSentDialog } from './edit-sent-dialog';
import { type MessagePin, PinDialog } from './pin-dialog';
import { SendDialog } from './send-dialog';

type SendButtonGroupProps = {
  message: { id: string; name: string };
  pins: MessagePin[];
  channels: InternalApiChannel[];
};

export function SendButtonGroup({ message: { id, name }, pins, channels }: SendButtonGroupProps) {
  const [sendOpen, setSendOpen] = useState(false);
  const [pinOpen, setPinOpen] = useState(false);
  const [editSentOpen, setEditSentOpen] = useState(false);

  return (
    <>
      <ButtonGroup className='flex-1'>
        <Button className='flex-1 border-r-0' onClick={() => setSendOpen(true)}>
          <SendIcon className='mt-0.5' />
          送信
        </Button>
        <ButtonGroupSeparator />
        <DropdownMenu>
          <DropdownMenuTrigger render={<Button size='icon' aria-label='その他の操作' />}>
            <ChevronDownIcon />
          </DropdownMenuTrigger>
          <DropdownMenuContent align='end' className='w-auto'>
            <DropdownMenuItem onClick={() => setPinOpen(true)}>
              <PinIcon className='mt-0.5' />
              メッセージを固定
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => setEditSentOpen(true)}>
              <PencilIcon className='mt-0.5' />
              送信済みのメッセージを編集
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </ButtonGroup>
      <SendDialog
        id={id}
        name={name}
        channels={channels}
        open={sendOpen}
        onOpenChange={setSendOpen}
      />
      <PinDialog
        id={id}
        name={name}
        pins={pins}
        channels={channels}
        open={pinOpen}
        onOpenChange={setPinOpen}
      />
      <EditSentDialog id={id} name={name} open={editSentOpen} onOpenChange={setEditSentOpen} />
    </>
  );
}

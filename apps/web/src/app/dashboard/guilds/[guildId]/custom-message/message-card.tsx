'use client';

import { PencilIcon } from 'lucide-react';
import { useState } from 'react';
import { DiscordMessage } from '@/components/discord/preview/message';
import type { MessageResources } from '@/components/discord/resources';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardAction,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { type EditableMessage, EditDialog } from './edit-dialog';
import { MessageMenu } from './message-menu';
import type { MessagePin } from './pin-dialog';
import { SendButtonGroup } from './send-button-group';

type MessageCardProps = {
  message: EditableMessage;
  pins: MessagePin[];
  resources: MessageResources;
};

export function MessageCard({ message, pins, resources }: MessageCardProps) {
  const [editOpen, setEditOpen] = useState(false);

  return (
    <Card size='sm' className='bg-card/50'>
      <CardHeader className='items-center gap-y-0'>
        <CardTitle className='truncate'>{message.name}</CardTitle>
        <CardAction className='row-span-1 self-center'>
          <MessageMenu
            id={message.id}
            name={message.name}
            pinned={pins.some((pin) => pin.customMessageId === message.id)}
          />
        </CardAction>
      </CardHeader>
      <CardContent>
        <div className='h-56 overflow-hidden rounded-lg border bg-discord-background' inert>
          <div className='h-full overflow-hidden scroll-fade-b'>
            <DiscordMessage
              components={message.components}
              resources={resources}
              className='border-0 p-4 zoom-90'
            />
          </div>
        </div>
      </CardContent>
      <CardFooter className='gap-2'>
        <Button className='flex-1' variant='outline' onClick={() => setEditOpen(true)}>
          <PencilIcon className='mt-0.5' />
          編集
        </Button>
        <SendButtonGroup message={message} pins={pins} channels={resources.channels ?? []} />
      </CardFooter>
      <EditDialog
        message={message}
        resources={resources}
        open={editOpen}
        onOpenChange={setEditOpen}
      />
    </Card>
  );
}

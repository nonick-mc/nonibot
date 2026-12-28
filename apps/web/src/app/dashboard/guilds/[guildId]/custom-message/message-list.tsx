import { ListIcon } from 'lucide-react';
import type { MessageResources } from '@/components/discord/resources';
import { Empty, EmptyHeader, EmptyMedia, EmptyTitle } from '@/components/ui/empty';
import type { EditableMessage } from './edit-dialog';
import { MessageCard } from './message-card';

type MessageListProps = {
  messages: EditableMessage[];
  resources: MessageResources;
};

export function MessageList({ messages, resources }: MessageListProps) {
  if (!messages.length) {
    return (
      <Empty className='border border-dashed'>
        <EmptyHeader>
          <EmptyMedia variant='icon'>
            <ListIcon />
          </EmptyMedia>
          <EmptyTitle>保存したメッセージがありません</EmptyTitle>
        </EmptyHeader>
      </Empty>
    );
  }

  return (
    <div className='grid gap-4 md:grid-cols-2 xl:grid-cols-3'>
      {messages.map((message) => (
        <MessageCard key={message.id} message={message} resources={resources} />
      ))}
    </div>
  );
}

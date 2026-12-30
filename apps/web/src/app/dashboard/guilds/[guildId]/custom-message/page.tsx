import { PlusIcon } from 'lucide-react';
import type { Metadata } from 'next';
import { Header } from '@/components/header';
import { Button } from '@/components/ui/button';
import { getCustomActionAllowedComponents } from '@/lib/custom-action';
import { verifyDashboardAccessPermission } from '@/lib/dal';
import { db } from '@/lib/db';
import { getApplicationEmojis, getChannels, getGuildEmojis, getRoles } from '@/lib/discord/api';
import { sortChannels, sortRoles } from '@/lib/discord/utils';
import { CreateDialog } from './create-dialog';
import type { EditableMessage } from './edit-dialog';
import { MessageList } from './message-list';
import { maxSavedMessages } from './schema';

export const metadata: Metadata = {
  title: 'カスタムメッセージ',
};

export default async function Page({
  params,
}: PageProps<'/dashboard/guilds/[guildId]/custom-message'>) {
  const { guildId } = await params;
  await verifyDashboardAccessPermission(guildId);

  const [channels, guildEmojis, applicationEmojis, roles, savedMessages, pins, allowedComponents] =
    await Promise.all([
      getChannels(guildId),
      getGuildEmojis(guildId),
      getApplicationEmojis(),
      getRoles(guildId),
      db.query.customMessage.findMany({
        where: (message, { eq }) => eq(message.guildId, guildId),
        columns: { id: true, name: true, components: true },
        orderBy: (message, { desc }) => desc(message.createdAt),
      }),
      db.query.customMessagePin.findMany({
        where: (pin, { eq }) => eq(pin.guildId, guildId),
        columns: { channelId: true, customMessageId: true },
        orderBy: (pin, { asc }) => asc(pin.createdAt),
      }),
      getCustomActionAllowedComponents(guildId),
    ]);

  const resources = {
    channels: sortChannels(channels),
    guildEmojis,
    applicationEmojis,
    roles: sortRoles(roles),
    allowedComponents,
  };

  return (
    <>
      <Header
        title='カスタムメッセージ'
        description={`最大${maxSavedMessages}件のメッセージを保存できます。（残り${Math.max(maxSavedMessages - savedMessages.length, 0)}件）`}
      >
        <CreateDialog resources={resources}>
          <Button disabled={savedMessages.length >= maxSavedMessages}>
            <PlusIcon />
            メッセージを作成する
          </Button>
        </CreateDialog>
      </Header>
      <MessageList
        messages={savedMessages as EditableMessage[]}
        pins={pins}
        resources={resources}
      />
    </>
  );
}

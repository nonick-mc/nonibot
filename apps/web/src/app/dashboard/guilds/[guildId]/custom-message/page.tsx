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
import type { SavedMessage } from './message-card';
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

  const [channels, guildEmojis, applicationEmojis, roles, savedMessages, allowedComponents] =
    await Promise.all([
      getChannels(guildId),
      getGuildEmojis(guildId),
      getApplicationEmojis(),
      getRoles(guildId),
      db.query.customMessage.findMany({
        where: (message, { eq }) => eq(message.guildId, guildId),
        columns: { id: true, name: true, components: true, createdAt: true, updatedAt: true },
        orderBy: (message, { desc }) => desc(message.createdAt),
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
        <CreateDialog
          {...resources}
          isFull={savedMessages.length >= maxSavedMessages}
          names={savedMessages.map((m) => m.name)}
        >
          <Button>
            <PlusIcon />
            メッセージを送信する
          </Button>
        </CreateDialog>
      </Header>
      <MessageList messages={savedMessages as SavedMessage[]} resources={resources} />
    </>
  );
}

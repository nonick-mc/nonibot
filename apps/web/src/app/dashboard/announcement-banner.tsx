//TODO: 将来的に通知Dropdownに移行予定

import { announcement } from '@repo/database';
import { and, desc, eq, gte, isNull, notInArray, or } from 'drizzle-orm';
import { XIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { getCachedSession } from '@/lib/dal';
import { db } from '@/lib/db';
import { dismissAnnouncement } from './announcement-action';
import { getDismissedAnnouncementIds } from './announcement-cookie';

async function getAnnouncement() {
  const session = await getCachedSession();
  if (!session) return;

  const { createdAt } = session.user;
  const dismissedIds = await getDismissedAnnouncementIds();

  const [row] = await db
    .select()
    .from(announcement)
    .where(
      and(
        eq(announcement.enabled, true),
        or(isNull(announcement.userCreatedBefore), gte(announcement.userCreatedBefore, createdAt)),
        notInArray(announcement.id, dismissedIds),
      ),
    )
    .orderBy(desc(announcement.createdAt))
    .limit(1);
  return row;
}

export async function AnnouncementBanner() {
  const item = await getAnnouncement().catch((error) => {
    console.error('お知らせの取得に失敗しました:', error);
  });
  if (!item) return null;

  return (
    <section
      aria-label='お知らせ'
      className='w-full border-b bg-primary text-primary-foreground px-4 py-0'
    >
      <div className='flex items-center justify-between gap-2'>
        <p className='flex-1 text-center text-sm'>
          <span className='font-medium'>{item.message}</span>{' '}
          {item.linkUrl && (
            <a
              href={item.linkUrl}
              target='_blank'
              rel='noopener noreferrer'
              className='text-primary-foreground/80 underline underline-offset-2 hover:no-underline'
            >
              {item.linkLabel ?? '詳細を見る'}
            </a>
          )}
        </p>
        <form action={dismissAnnouncement.bind(null, item.id)} className='-mr-2 flex-none'>
          <Button type='submit' variant='ghost' size='icon-sm' aria-label='お知らせを閉じる'>
            <XIcon />
          </Button>
        </form>
      </div>
    </section>
  );
}

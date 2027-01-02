import 'server-only';

import { cookies } from 'next/headers';
import { z } from 'zod';

const CookieName = 'dismissed_announcements';
const MaxDismissedIds = 20;

export async function getDismissedAnnouncementIds() {
  const value = (await cookies()).get(CookieName)?.value ?? '';
  return value
    .split('.')
    .filter((id) => z.uuid().safeParse(id).success)
    .slice(0, MaxDismissedIds);
}

export async function addDismissedAnnouncementId(id: string) {
  const ids = [...new Set([id, ...(await getDismissedAnnouncementIds())])];
  (await cookies()).set(CookieName, ids.slice(0, MaxDismissedIds).join('.'), {
    maxAge: 60 * 60 * 24 * 365,
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
  });
}

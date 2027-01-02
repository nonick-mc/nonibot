'use server';

import { z } from 'zod';
import { addDismissedAnnouncementId } from './announcement-cookie';

export async function dismissAnnouncement(id: string) {
  const result = z.uuid().safeParse(id);
  if (result.success) await addDismissedAnnouncementId(result.data);
}

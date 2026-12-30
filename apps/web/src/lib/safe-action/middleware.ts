import 'server-only';

import { createMiddleware } from 'next-safe-action';
import { canAccessDashboard, getCachedSession } from '../dal';
import { SnowflakeRegex } from '../discord/zod';
import rateLimit from '../rate-limit';
import { ActionClientError } from './error';

const limiter = rateLimit({
  interval: 10 * 1000, // 10秒
});

export const authMiddleware = createMiddleware().define(async ({ next }) => {
  const session = await getCachedSession();
  if (!session) throw new ActionClientError('ログインしていません。再度ログインしてください。');

  try {
    await limiter.check(5, session.user.id);
  } catch {
    throw new ActionClientError('操作の回数が多すぎます。時間をおいて再度お試しください。');
  }

  return next({ ctx: { session } });
});

export const guildPermissionMiddleware = createMiddleware().define(
  async ({ next, ctx, bindArgsClientInputs }) => {
    const [guildId] = bindArgsClientInputs as [string];

    if (typeof guildId !== 'string' || !SnowflakeRegex.test(guildId)) {
      throw new ActionClientError('この操作を行う権限がありません。');
    }

    const hasPermission = await canAccessDashboard(guildId);
    if (!hasPermission) throw new ActionClientError('この操作を行う権限がありません。');

    return next({ ctx });
  },
);

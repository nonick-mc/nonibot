import assert from 'node:assert/strict';
import { mock, test } from 'node:test';
import type { Guild } from 'discord.js';
import { sendWelcomeMessage } from '../src/app/core/send-welcome-message';

const message = { content: 'Welcome' };

function makeGuild(audit = false) {
  const owner = { send: mock.fn(async () => {}) };
  const inviter = { send: mock.fn(async () => {}) };
  const entry = { targetId: 'bot', executor: { fetch: async () => inviter } };
  const guild = {
    client: { user: { id: 'bot' } },
    members: { me: { permissions: { has: () => audit } } },
    fetchOwner: async () => ({ user: owner }),
    fetchAuditLogs: async () => ({ entries: { first: () => entry } }),
  };
  return { guild, owner, inviter, entry };
}

test('DM の送信先は監査ログの閲覧権限がある場合は導入者、ない場合はオーナー', async () => {
  for (const audit of [false, true]) {
    const { guild, owner, inviter } = makeGuild(audit);
    await sendWelcomeMessage(guild as unknown as Guild, message);
    assert.equal(owner.send.mock.callCount(), audit ? 0 : 1);
    assert.equal(inviter.send.mock.callCount(), audit ? 1 : 0);
  }
});

for (const step of ['fetchOwner', 'fetchAuditLogs', 'fetch', 'send'] as const) {
  test(`${step} の失敗を捕捉する`, async (t) => {
    const { guild, inviter, entry } = makeGuild(true);
    const warn = t.mock.method(console, 'warn', () => {});
    const fail = async () => {
      throw new Error('unavailable');
    };
    if (step === 'send') inviter.send.mock.mockImplementation(fail);
    else if (step === 'fetch') entry.executor.fetch = fail;
    else guild[step] = fail;

    await sendWelcomeMessage(guild as unknown as Guild, message);
    assert.equal(warn.mock.callCount(), 1);
  });
}

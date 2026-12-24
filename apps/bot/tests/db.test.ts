import assert from 'node:assert/strict';
import test from 'node:test';

test('idle PostgreSQL connection errors are handled and logged', async (t) => {
  const originalUrl = process.env.DATABASE_URL;
  process.env.DATABASE_URL = 'postgresql://synthetic:unused@127.0.0.1:1/synthetic';
  t.after(() => {
    if (originalUrl === undefined) delete process.env.DATABASE_URL;
    else process.env.DATABASE_URL = originalUrl;
  });
  const log = t.mock.method(console, 'error', () => {});
  const { db } = await import('../src/lib/db');
  t.after(() => db.$client.end());

  const error = new Error('terminating connection due to administrator command');
  assert.doesNotThrow(() => db.$client.emit('error', error));
  assert.equal(log.mock.callCount(), 1);
  assert.equal(log.mock.calls[0]?.arguments[1], error);

  // The listener must remain registered for later idle connection errors.
  const nextError = new Error('connection terminated unexpectedly');
  assert.doesNotThrow(() => db.$client.emit('error', nextError));
  assert.equal(log.mock.callCount(), 2);
  assert.equal(log.mock.calls[1]?.arguments[1], nextError);
});

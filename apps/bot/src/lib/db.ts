import * as schemas from '@repo/database';
import { drizzle } from 'drizzle-orm/node-postgres';

export const db = drizzle({
  connection: {
    connectionString: process.env.DATABASE_URL,
    ssl: false,
  },
  schema: {
    ...schemas,
  },
});

db.$client.on('error', (error: Error) => {
  console.error('[postgres pool error]', error);
});

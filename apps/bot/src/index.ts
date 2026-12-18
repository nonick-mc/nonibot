import 'dotenv/config';

import { setTimeout as sleep } from 'node:timers/promises';
import {
  AllowedMentionsTypes,
  DiscordAPIError,
  DiscordjsError,
  GatewayIntentBits,
  HTTPError,
  Partials,
  RateLimitError,
} from 'discord.js';
import { Client, dirname, load } from 'sunar';
import { assertApiEnv } from './api';

export const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.GuildModeration,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.DirectMessages,
    GatewayIntentBits.GuildVoiceStates,
  ],
  partials: [Partials.Channel, Partials.GuildMember, Partials.Message, Partials.User],
  allowedMentions: {
    parse: [AllowedMentionsTypes.Role, AllowedMentionsTypes.User],
  },
});

const isDiscordError = (e: unknown) =>
  e instanceof DiscordAPIError ||
  e instanceof DiscordjsError ||
  e instanceof HTTPError ||
  e instanceof RateLimitError;

process.on('unhandledRejection', (reason) => {
  console.error('[unhandledRejection]', reason);
});

process.on('uncaughtException', (error) => {
  console.error('[uncaughtException]', error);
  if (!isDiscordError(error)) process.exit(1);
});

const LOGIN_MAX_ATTEMPTS = 5;
const LOGIN_RETRY_DELAY_MS = 10_000;

// ログインに失敗した場合は数回再試行し、それでも失敗した場合はホスティング側に再起動させるため終了する
const login = async () => {
  // ログインに失敗すると client.destroy() によって client.token が null になるため、再試行時は明示的に渡す
  const token = client.token ?? undefined;

  for (let attempt = 1; attempt <= LOGIN_MAX_ATTEMPTS; attempt++) {
    try {
      await client.login(token);
      return;
    } catch (error) {
      console.error(
        `[login] Discordへのログインに失敗しました (${attempt}/${LOGIN_MAX_ATTEMPTS})`,
        error,
      );
      if (attempt < LOGIN_MAX_ATTEMPTS) await sleep(LOGIN_RETRY_DELAY_MS);
    }
  }

  process.exit(1);
};

const start = async () => {
  assertApiEnv();

  const base = dirname(import.meta.url);
  const baseDir = base.split('/').at(-1);

  await load(`${baseDir}/app/**/*.{mjs,ts}`);
  await login();
};

start();

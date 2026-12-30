import { Events } from 'discord.js';
import { execute, Signal } from 'sunar';
import { unpinMessages } from '../pin';

export const signal = new Signal(Events.MessageDelete);

execute(signal, async (message) => {
  if (!message.guildId) return;
  await unpinMessages(message.channelId, [message.id]);
});

import { Events } from 'discord.js';
import { execute, Signal } from 'sunar';
import { unpinMessages } from '../pin';

export const signal = new Signal(Events.MessageBulkDelete);

execute(signal, async (messages, channel) => {
  await unpinMessages(channel.id, [...messages.keys()]);
});

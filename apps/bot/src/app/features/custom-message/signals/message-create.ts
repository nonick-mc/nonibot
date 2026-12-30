import { ChannelType, Events } from 'discord.js';
import { execute, Signal } from 'sunar';
import { scheduleRepost } from '../pin';

export const signal = new Signal(Events.MessageCreate);

execute(signal, (message) => {
  if (message.channel.type !== ChannelType.GuildText) return;
  scheduleRepost(message.channel);
});

import { isDeepStrictEqual } from 'node:util';
import { EmbedType, type Message } from 'discord.js';

const snapshot = (m: Message) => [
  m.content,
  // リンクから自動生成される埋め込み(rich 以外)の追加・更新は変更として扱わない
  m.embeds
    .filter((e) => e.data.type === undefined || e.data.type === EmbedType.Rich)
    .map((e) => e.toJSON()),
  [...m.attachments.keys()],
  m.components.map((c) => c.toJSON()),
];

// content / embeds / files / components のいずれかに変更があるか
export function isMessageChanged(oldMessage: Message, newMessage: Message) {
  return !isDeepStrictEqual(snapshot(oldMessage), snapshot(newMessage));
}

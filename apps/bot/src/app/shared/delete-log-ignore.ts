// 削除ログに記録しないメッセージのID
const ignoredIds = new Set<string>();

export function ignoreDeleteLog(messageId: string) {
  ignoredIds.add(messageId);
  setTimeout(() => ignoredIds.delete(messageId), 30_000).unref();
}

export function unignoreDeleteLog(messageId: string) {
  ignoredIds.delete(messageId);
}

export function consumeDeleteLogIgnore(messageId: string) {
  return ignoredIds.delete(messageId);
}

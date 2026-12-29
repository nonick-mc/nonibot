import { Links } from '@repo/shared/constants';
import { blog, source } from '@/lib/source';

export const dynamic = 'force-static';

const BASE_URL = process.env.BETTER_AUTH_URL as string;

type Page = { url: string; data: { title?: string; description?: string } };

function toListItem({ url, data }: Page) {
  const link = `- [${data.title}](${BASE_URL}${url})`;
  return data.description ? `${link}: ${data.description}` : link;
}

export function GET() {
  const docs = source.getPageTree().children.flatMap((node) => {
    if (node.type === 'separator') return ['', `## ${node.name}`, ''];
    const page = node.type === 'page' && source.getNodePage(node);
    return page ? [toListItem(page)] : [];
  });

  const lines = [
    '# nonibot',
    '',
    '> nonibotは、Discordサーバー運営のサポートに特化した次世代のDiscordBotです。',
    '',
    '- 料金: 全ての機能を無料で使用することができます。有料プランはありません。',
    '- 対応言語: 日本語のみ',
    `- 公式サイト: ${Links.Website}`,
    `- 公式リポジトリ: ${Links.Repository}`,
    `- 導入方法: [ダッシュボード](${BASE_URL}/dashboard)にDiscordアカウントでログインし、サーバーにBotを追加します。`,
    `- サポート: [公式サポートサーバー](${Links.SupportServer})`,
    `- 今後の開発予定: [ロードマップ](${Links.Roadmap})`,
    '',
    '## ドキュメント',
    '',
    ...docs,
    '',
    '## 最新情報',
    '',
    ...blog.getPages().map(toListItem),
  ];

  return new Response(`${lines.join('\n')}\n`);
}

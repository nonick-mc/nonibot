import { RootProvider } from 'fumadocs-ui/provider/next';
import type { Metadata, Viewport } from 'next';
import { Geist_Mono, Noto_Sans_JP } from 'next/font/google';
import './globals.css';
import { NuqsAdapter } from 'nuqs/adapters/next/app';
import { RouterEventsProvider } from '@/components/router-events-provider';
import { Toaster } from '@/components/ui/sonner';
import { TooltipProvider } from '@/components/ui/tooltip';
import { cn } from '@/lib/utils';

const notoSansJP = Noto_Sans_JP({
  subsets: ['latin'],
  variable: '--font-sans',
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.BETTER_AUTH_URL as string),
  title: {
    default: 'nonibot',
    template: '%s - nonibot',
  },
  description: 'あなたのDiscordサーバーをもっと便利に。',
};

export const viewport: Viewport = {
  themeColor: '#0073f5',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang='ja'
      suppressHydrationWarning
      className={cn('antialiased', geistMono.variable, 'font-sans', notoSansJP.variable)}
    >
      <body className='min-h-screen flex flex-col'>
        <RootProvider
          i18n={{
            translations: {
              displayName: '日本語',
              search: '検索...',
              searchNoResult: '検索結果が見つかりません',
              searchOpen: '検索を開く',
              searchClose: '検索を閉じる',
              toc: 'このページの内容',
              tocNoHeadings: '見出しがありません',
              tocInline: '目次',
              lastUpdate: '最終更新日',
              chooseLanguage: '言語を選択',
              nextPage: '次のページ',
              previousPage: '前のページ',
              chooseTheme: 'テーマ',
              editOnGithub: 'GitHubで編集',
              themeToggle: 'テーマを切り替える',
              themeLight: 'ライト',
              themeDark: 'ダーク',
              themeSystem: 'システム',
              codeBlockCopy: 'テキストをコピー',
              codeBlockCopied: 'コピーしました',
              accordionCopyAnchor: 'リンクをコピー',
              headingCopyAnchor: 'アンカーリンクをコピー',
              bannerClose: 'バナーを閉じる',
              menuToggle: 'メニューを切り替える',
              pageActionsCopyMarkdown: 'Markdownをコピー',
              pageActionsOpen: '開く',
              pageActionsOpenGitHub: 'GitHubで開く',
              pageActionsViewMarkdown: 'Markdownで表示',
              pageActionsOpenScira: 'Scira AIで開く',
              pageActionsOpenChatGPT: 'ChatGPTで開く',
              pageActionsOpenClaude: 'Claudeで開く',
              pageActionsOpenCursor: 'Cursorで開く',
              pageActionsOpenInLLMPrompt: '{url} を読んで、質問に答えてください。',
              sidebarOpen: 'サイドバーを開く',
              sidebarCollapse: 'サイドバーを閉じる',
              typeTableProp: 'プロパティ',
              typeTableType: '型',
              typeTableDefault: 'デフォルト',
              typeTableParameters: 'パラメータ',
              typeTableReturns: '戻り値',
              notFoundTitle: 'ページが見つかりません',
              notFoundDescription:
                'お探しのページは削除されたか、名前が変更されたか、一時的に利用できない可能性があります。',
              notFoundLink: 'トップへ戻る',
            },
          }}
          theme={{
            attribute: 'class',
            defaultTheme: 'system',
            enableSystem: true,
            disableTransitionOnChange: true,
          }}
        >
          <NuqsAdapter>
            <TooltipProvider>{children}</TooltipProvider>
            <Toaster position='top-center' />
            <RouterEventsProvider />
          </NuqsAdapter>
        </RootProvider>
      </body>
    </html>
  );
}

'use client';

import type { Placeholder } from '@repo/placeholders';
import { CDNRoutes, ImageFormat, RouteBases } from 'discord-api-types/v10';
import { type parse, rules, SimpleMarkdown } from 'discord-markdown-parser';
import type { ParserRules } from 'discord-markdown-parser/dist/simple-markdown';
import type { PropsWithChildren } from 'react';
import { Fragment, type ReactNode, useContext, useState } from 'react';
import { Twemoji as TwemojiImage } from '@/components/twemoji';
import { Tooltip, TooltipTrigger } from '@/components/ui/tooltip';
import { cn } from '@/lib/utils';
import { PreviewResourcesContext } from './context';
import { ChannelMention, GuildNavigationMention, Mention, RoleMention } from './mention';
import { PlaceholderTooltipContent } from './placeholder-tooltip';

// Component
export function InlineCode({ children }: PropsWithChildren) {
  return (
    <code
      className={cn(
        'inline-block ring-1 ring-inset ring-discord-code-border rounded px-0.75 font-mono ',
        'bg-discord-code',
        'text-[13.6px] in-[.discord-container]:text-[11.9px] in-[.discord-container]:leading-4.5',
      )}
    >
      {children}
    </code>
  );
}

export function CodeBlock({ children }: PropsWithChildren) {
  return (
    <pre className='border border-discord-code-border whitespace-pre-wrap rounded p-1.75 font-mono text-[14px] leading-4.5 bg-discord-code text-discord-code-foreground'>
      <code>{children}</code>
    </pre>
  );
}

export function BlockQuote({ children }: PropsWithChildren) {
  return (
    <div className='my-1 flex justify-stretch'>
      <div className='bg-discord-quote w-1 rounded' />
      <blockquote className='flex-1 pl-3 pr-2 mb-0.5 text-muted-foreground'>{children}</blockquote>
    </div>
  );
}

export function Subtext({ children }: PropsWithChildren) {
  return (
    <small className='text-[14px] in-[.discord-container]:text-[12px] leading-4.75 in-[.discord-container]:leading-4 text-muted-foreground'>
      {children}
      <br />
    </small>
  );
}

export function SpoilerText({ children }: { children: ReactNode }) {
  const [revealed, setRevealed] = useState(false);
  return (
    // biome-ignore lint/a11y/noStaticElementInteractions: spoiler
    // biome-ignore lint/a11y/useKeyWithClickEvents: spoiler
    <span
      className={cn(
        'cursor-pointer rounded px-0 transition-all wrap-break-word box-decoration-clone',
        revealed
          ? 'bg-discord-spoiler/10'
          : 'bg-discord-spoiler hover:brightness-90 dark:hover:brightness-120 select-none',
      )}
      onClick={() => setRevealed(true)}
    >
      <span className={cn(!revealed && 'opacity-0')}>{children}</span>
    </span>
  );
}

export function Link({ href, children }: { href: string; children?: ReactNode }) {
  return (
    <a href={href} className='text-discord-link hover:underline' target='_blank' rel='noreferrer'>
      {children ?? href}
    </a>
  );
}

export function Emoji({ id, name, animated }: { id: string; name: string; animated: boolean }) {
  return (
    // biome-ignore lint/performance/noImgElement: Unknown Size Emoji
    <img
      src={`${RouteBases.cdn}/${CDNRoutes.emoji(id, animated ? ImageFormat.GIF : ImageFormat.WebP)}`}
      alt={`:${name}:`}
      className='inline-block h-[1.375em] w-[1.375em] align-text-bottom'
    />
  );
}

export function PlainText({ children }: PropsWithChildren) {
  return <span className='inline-block [text-decoration-line:inherit]'>{children}</span>;
}

export function Twemoji({ name }: { name: string }) {
  return (
    <TwemojiImage className='m-0 inline-block h-[1.375em] w-[1.375em] align-text-bottom'>
      {name}
    </TwemojiImage>
  );
}

const HeadingSizeClass = {
  1: 'text-[24px] leading-8',
  2: 'text-[20px] leading-6.75',
  3: 'text-[16px] leading-[21.5px]',
} as const;

// https://docs.discord.com/developers/reference#message-formatting-timestamp-styles
const RelaviteTimeFormatter = new Intl.RelativeTimeFormat('ja-JP', { numeric: 'auto' });
const RelativeTimeDivisions: [Intl.RelativeTimeFormatUnit, number][] = [
  ['year', 60 * 60 * 24 * 365],
  ['month', 60 * 60 * 24 * 30],
  ['week', 60 * 60 * 24 * 7],
  ['day', 60 * 60 * 24],
  ['hour', 60 * 60],
  ['minute', 60],
];

function formatRelativeTime(date: Date) {
  const diffSeconds = Math.round((date.getTime() - Date.now()) / 1000);
  const division = RelativeTimeDivisions.find(([, seconds]) => Math.abs(diffSeconds) >= seconds);
  if (!division) return RelaviteTimeFormatter.format(diffSeconds, 'second');
  const [unit, secondsInUnit] = division;
  return RelaviteTimeFormatter.format(Math.round(diffSeconds / secondsInUnit), unit);
}

function formatDiscordTimestamp(date: Date, format: string | undefined) {
  switch (format) {
    case 't':
      return date.toLocaleTimeString('ja-JP', { hour: '2-digit', minute: '2-digit' });
    case 'T':
      return date.toLocaleTimeString('ja-JP', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      });
    case 'd':
      return date.toLocaleDateString('ja-JP', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
      });
    case 'D':
      return date.toLocaleDateString('ja-JP', { year: 'numeric', month: 'long', day: 'numeric' });
    case 'F':
      return date.toLocaleString('ja-JP', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        weekday: 'long',
        hour: '2-digit',
        minute: '2-digit',
      });
    case 'R':
      return formatRelativeTime(date);
    default:
      return date.toLocaleString('ja-JP', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
  }
}

// AST Parser
type ASTNode = ReturnType<typeof parse>[number];
const atLineStart = (_: string, state: any) =>
  (state.prevCapture as string[] | null) === null ||
  (state.prevCapture as string[])[0].endsWith('\n');

const ListLookbehindR = /(?:^|\n)( *)$/;
const PlaceholderR = /^\{\{\s*(\w+)\s*\}\}/;
const ListBulletPat = '(?:[*+-]|\\d+\\.)';
const CustomListR = new RegExp(
  '^( *)(' +
    ListBulletPat +
    ') [^\\n]*' + // 最初のアイテム行
    '(?:\\n[ \\t]*' +
    ListBulletPat +
    ' [^\\n]*)*' + // 後続のリスト行（ネストを含む）
    '(?:\\n{2,}|\\n|$)', // 終端（空白行 or 改行 or 末尾）
);

const newRules: ParserRules = {
  ...rules,
  link: SimpleMarkdown.defaultRules.link,
  list: {
    ...SimpleMarkdown.defaultRules.list,
    match: (source: string, state) => {
      const prevCaptureStr = (state.prevCapture as string[] | null)?.[0] ?? '';
      const startCapture = ListLookbehindR.exec(prevCaptureStr);
      if (!startCapture || !(state._list || !state.inline)) return null;
      return CustomListR.exec(startCapture[1] + source);
    },
    // LIST_R が消費した末尾の \n\n をノードに記録し、renderNode で <br> として復元する
    parse: (capture, parse, state) => {
      const node = SimpleMarkdown.defaultRules.list.parse(capture, parse, state);
      return { ...node, trailingNewline: /\n{2,}$/.test(capture[0] as string) };
    },
  },
  heading: {
    ...rules.heading,
    match: (source: string, state) =>
      atLineStart(source, state) ? /^(#{1,3}) +([^\n]+?)(\n|$)/.exec(source) : null,
  },
  subtext: {
    ...rules.subtext,
    match: (source: string, state) =>
      atLineStart(source, state) ? /^-# +([^\n]+?)(\n|$)/.exec(source) : null,
  },
  guildNavigation: {
    order: rules.guildNavigation.order,
    match: (source: string) =>
      /^<(id|\d{17,20}):(?:(customize|browse|guide)|(linked-roles)(:\d{17,20})?)>/.exec(source),
    parse: rules.guildNavigation.parse,
  },
  placeholder: {
    order: SimpleMarkdown.defaultRules.strong.order,
    match: (source: string) => PlaceholderR.exec(source),
    parse: (capture) => ({ key: capture[1] }),
  },
};

const customParser = SimpleMarkdown.parserFor(newRules);

function renderNode(node: ASTNode, key: number, placeholders: Placeholder | undefined): ReactNode {
  const content = node.content as ASTNode[] | string | undefined;
  const nested = Array.isArray(content)
    ? renderNodes(content, placeholders)
    : typeof content === 'string'
      ? content
      : null;

  switch (node.type) {
    // Markdown
    case 'text':
      return <PlainText key={key}>{node.content as string}</PlainText>;
    case 'strong':
      return <strong key={key}>{nested}</strong>;
    case 'em':
      return <em key={key}>{nested}</em>;
    case 'underline':
    case 'u':
      return (
        <span key={key} className='underline'>
          {nested}
        </span>
      );
    case 'strikethrough':
    case 'del':
      return <s key={key}>{nested}</s>;
    case 'inlineCode':
      return <InlineCode key={key}>{node.content}</InlineCode>;
    case 'codeBlock':
      return <CodeBlock key={key}>{node.content}</CodeBlock>;
    case 'spoiler':
      return <SpoilerText key={key}>{nested}</SpoilerText>;
    case 'list': {
      const ordered = node.ordered as boolean;
      const items = node.items as ASTNode[][];
      const Tag = ordered ? 'ol' : 'ul';
      return (
        <Fragment key={key}>
          <Tag className={cn('mt-1', ordered ? 'list-decimal pl-5' : 'list-disc pl-4')}>
            {items.map((item, i) => (
              // biome-ignore lint/suspicious/noArrayIndexKey: <explanation>
              <li key={i} className='mb-1'>
                {renderNodes(item, placeholders)}
              </li>
            ))}
          </Tag>
          {(node.trailingNewline as boolean) && <br />}
        </Fragment>
      );
    }
    case 'blockQuote':
      return <BlockQuote key={key}>{nested}</BlockQuote>;
    case 'heading': {
      const level = node.level as 1 | 2 | 3;
      const Tag = `h${level}` as 'h1' | 'h2' | 'h3';
      return (
        <Tag
          key={key}
          className={cn(
            'font-semibold text-discord-strong',
            HeadingSizeClass[level],
            'not-in-[.discord-container]:my-2',
            'in-[.discord-container]:not-first:mt-4',
            'in-[.discord-container]:not-last:mb-2',
          )}
        >
          {nested}
        </Tag>
      );
    }
    case 'emoticon':
    case 'escape':
      return typeof content === 'string' ? <PlainText key={key}>{content}</PlainText> : null;
    case 'subtext':
      return <Subtext key={key}>{nested}</Subtext>;
    case 'br':
    case 'newline':
      return <br key={key} />;
    case 'autolink':
    case 'url':
    case 'link': {
      const href = (node.target ?? node.href ?? node.url ?? '') as string;
      return (
        <Link key={key} href={href}>
          {nested}
        </Link>
      );
    }

    // メンション
    case 'channel':
      return <ChannelMention key={key} id={node.id as string} />;
    case 'user':
      return <Mention key={key}>@ユーザー</Mention>;
    case 'role':
      return <RoleMention key={key} id={node.id as string} />;
    case 'everyone':
    case 'here':
      return <Mention key={key}>@{node.type}</Mention>;
    case 'slashCommand':
      return <Mention key={key}>/{node.name as string}</Mention>;
    case 'guildNavigation':
      return <GuildNavigationMention key={key} variant={node.navigation} />;
    case 'timestamp': {
      const date = new Date(Number(node.timestamp) * 1000);
      return (
        <span key={key} className='inline-block rounded px-0.5 bg-discord-spoiler/30'>
          {formatDiscordTimestamp(date, node.format as string | undefined)}
        </span>
      );
    }

    // 絵文字
    case 'emoji':
      return <Emoji key={key} id={node.id} name={node.name} animated={node.animated} />;
    case 'twemoji':
      return <Twemoji key={key} name={node.name} />;

    // プレースホルダー
    case 'placeholder': {
      const placeholderKey = node.key as string;

      const placeholder = placeholders?.find((v) => v.key === placeholderKey);
      if (!placeholder) return `{{${placeholderKey}}}`;

      return (
        <Tooltip key={key}>
          <TooltipTrigger
            render={
              <span className='inline-block cursor-pointer rounded px-0.5 font-mono ring-1 ring-inset ring-primary' />
            }
          >
            {placeholderKey}
          </TooltipTrigger>
          <PlaceholderTooltipContent>{placeholder.description}</PlaceholderTooltipContent>
        </Tooltip>
      );
    }

    default:
      if (Array.isArray(content))
        return <span key={key}>{renderNodes(content, placeholders)}</span>;
      if (typeof content === 'string') return <PlainText key={key}>{content}</PlainText>;
      return null;
  }
}

function renderNodes(nodes: ASTNode[], placeholders: Placeholder | undefined): ReactNode {
  const result: ReactNode[] = [];
  let i = 0;
  // 連結するtextノードを結合
  while (i < nodes.length) {
    if (nodes[i].type === 'text') {
      const start = i;
      let text = '';
      while (i < nodes.length && nodes[i].type === 'text') {
        text += nodes[i].content as string;
        i++;
      }
      result.push(<PlainText key={start}>{text}</PlainText>);
    } else {
      result.push(renderNode(nodes[i], i, placeholders));
      i++;
    }
  }
  return result;
}

export function DiscordMarkdown({ content }: { content: string }) {
  const { placeholders } = useContext(PreviewResourcesContext);
  if (!content) return null;
  return (
    <span
      className={cn(
        'whitespace-pre-wrap wrap-break-words text-[16px] in-[.discord-container]:text-[14px] leading-[21.5px] in-[.discord-container]:leading-4.75 align-bottom',
      )}
    >
      {renderNodes(
        customParser(content, { inline: true, extended: true, _list: true }),
        placeholders,
      )}
    </span>
  );
}

import { SearchXIcon } from 'lucide-react';
import type { Route } from 'next';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@/components/ui/empty';

export default function NotFound() {
  return (
    <main className='flex flex-1 items-center justify-center px-4 py-24'>
      <Empty>
        <EmptyHeader>
          <EmptyMedia variant='icon'>
            <SearchXIcon />
          </EmptyMedia>
          <EmptyTitle>ページが見つかりません</EmptyTitle>
          <EmptyDescription>
            お探しのページは削除されたか、URLが変更された可能性があります。
          </EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
          <div className='flex flex-wrap justify-center gap-3'>
            <Button render={<Link href='/'>トップへ戻る</Link>} nativeButton={false} />
            <Button
              variant='outline'
              render={<Link href={'/docs' as Route}>ドキュメントを見る</Link>}
              nativeButton={false}
            />
          </div>
        </EmptyContent>
      </Empty>
    </main>
  );
}

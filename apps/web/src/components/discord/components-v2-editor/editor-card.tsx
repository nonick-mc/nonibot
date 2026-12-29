'use client';

import {
  ChevronDownIcon,
  CircleAlertIcon,
  GripVerticalIcon,
  type LucideIcon,
  Trash2Icon,
} from 'lucide-react';
import {
  type CSSProperties,
  type PropsWithChildren,
  type ReactNode,
  useContext,
  useEffect,
  useState,
} from 'react';
import { get, useFormState } from 'react-hook-form';
import { cn } from '@/lib/utils';
import { IsOverlayContext, SortableItemContext, SortableItemHandle } from '../../reui/sortable';
import { Button } from '../../ui/button';
import { Card } from '../../ui/card';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '../../ui/collapsible';
import { EditorCardDepthContext, useComponentEditorContext } from './context';

// マウント中のEditorCardの開閉状態
const liveOpenStates = new Map<string, boolean>();

// react-hook-form のエラーオブジェクトに、フィールド単位のエラー(葉)が1つでもあるか
function hasError(node: unknown): boolean {
  if (!node || typeof node !== 'object') return false;
  if ('type' in node && typeof node.type === 'string') return true;
  return Object.entries(node).some(([key, child]) => key !== 'ref' && hasError(child));
}

const MaxDepth = 5;
const depthBackground =
  'bg-[color-mix(in_oklab,var(--card),black_calc(var(--editor-depth)*1%))] dark:bg-[color-mix(in_oklab,var(--card),black_calc(var(--editor-depth)*6%))]';

type EditorCardProps = {
  icon: LucideIcon;
  title: string;
  headerActions?: ReactNode;
  withSortableItemHandle?: boolean;
};

export function EditorCard({
  icon: Icon,
  title,
  children,
  headerActions,
  withSortableItemHandle,
}: PropsWithChildren<EditorCardProps>) {
  const { onRemove, basePath } = useComponentEditorContext();
  const { errors } = useFormState({ name: basePath });
  const invalid = hasError(get(errors, basePath));

  const depth = useContext(EditorCardDepthContext);
  const isOverlay = useContext(IsOverlayContext);
  const { isDragging } = useContext(SortableItemContext);
  const [open, setOpen] = useState(
    () => (isOverlay ? liveOpenStates.get(basePath) : undefined) ?? true,
  );

  useEffect(() => {
    if (isOverlay) return;
    liveOpenStates.set(basePath, open);
    return () => {
      liveOpenStates.delete(basePath);
    };
  }, [basePath, open, isOverlay]);

  // ドラッグ中(元の位置もプレビューも)は閉じて表示する。state の `open` は変えないので、ドロップ後に元へ戻る。
  // ハンドルなしのカードは親の SortableItem の isDragging を拾うので除外する
  const expanded = open && !(withSortableItemHandle && isDragging);

  return (
    <div className='flex gap-1 w-full min-w-0'>
      <Collapsible
        open={expanded}
        onOpenChange={setOpen}
        render={
          <Card
            className={cn(
              'flex-1 min-w-0 pt-0 pb-0 gap-0',
              depthBackground,
              !expanded && invalid && 'ring-destructive',
            )}
            style={{ '--editor-depth': Math.min(depth, MaxDepth) } as CSSProperties}
          />
        }
      >
        <div className='flex items-center gap-3 px-4 py-2'>
          <div className='flex-1 min-w-0 flex items-center gap-1'>
            {withSortableItemHandle && (
              <SortableItemHandle>
                <GripVerticalIcon className='size-4 text-muted-foreground' />
              </SortableItemHandle>
            )}
            {children && (
              <CollapsibleTrigger
                render={
                  <Button
                    variant='ghost'
                    size='icon-sm'
                    aria-label='開閉'
                    className='aria-expanded:bg-transparent hover:aria-expanded:bg-muted dark:hover:aria-expanded:bg-muted/50'
                  />
                }
                className='group'
              >
                <ChevronDownIcon className='-rotate-90 transition-transform duration-200 group-data-panel-open:rotate-0' />
              </CollapsibleTrigger>
            )}
            <div className='flex items-center gap-1'>
              {!expanded && invalid ? (
                <CircleAlertIcon className='size-4 text-destructive' />
              ) : (
                <Icon className='size-4 text-muted-foreground' />
              )}
              <span className='text-sm font-medium shrink-0'>{title}</span>
            </div>
          </div>
          <div className='flex items-center gap-0.5'>
            {headerActions}
            <Button variant='ghost' size='icon-sm' aria-label={`${title}を削除`} onClick={onRemove}>
              <Trash2Icon className='text-destructive' />
            </Button>
          </div>
        </div>
        {children && (
          <CollapsibleContent
            keepMounted
            className='h-(--collapsible-panel-height) overflow-hidden transition-[height] duration-200 ease-out data-starting-style:h-0 data-ending-style:h-0'
          >
            <Card className='rounded-t-none border-t bg-transparent p-4'>
              <EditorCardDepthContext.Provider value={depth + 1}>
                {children}
              </EditorCardDepthContext.Provider>
            </Card>
          </CollapsibleContent>
        )}
      </Collapsible>
    </div>
  );
}

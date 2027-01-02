import { ButtonStyle } from 'discord-api-types/v10';
import { ExternalLinkIcon } from 'lucide-react';
import type { ComponentProps } from 'react';
import { cn } from '@/lib/utils';
import { Button } from '../../ui/button';
import { Emoji, Twemoji } from './markdown';

type DiscordButtonEmoji = { id?: string; name: string; animated?: boolean };

const GrayButtonClass =
  'border-discord-button-border bg-discord-button text-discord-strong hover:bg-[rgb(148_148_156/20%)] hover:text-discord-strong';

const ButtonStyleClass: Partial<Record<ButtonStyle, string>> = {
  [ButtonStyle.Secondary]: GrayButtonClass,
  [ButtonStyle.Link]: GrayButtonClass,
  [ButtonStyle.Primary]: 'border-white/8 bg-discord-primary text-white hover:bg-discord-primary/80',
  [ButtonStyle.Success]: 'border-white/8 bg-discord-success text-white hover:bg-discord-success/80',
  [ButtonStyle.Danger]: 'border-white/8 bg-discord-danger text-white hover:bg-discord-danger/80',
};

export function DiscordButtonEmoji({ id, name, animated }: DiscordButtonEmoji) {
  return id ? <Emoji id={id} name={name} animated={!!animated} /> : <Twemoji name={name} />;
}

type DiscordButtonProps = Omit<ComponentProps<typeof Button>, 'style'> & {
  buttonStyle: ButtonStyle;
  label?: string;
  emoji?: DiscordButtonEmoji | null;
};

export function DiscordButton({
  buttonStyle,
  label,
  emoji,
  className,
  ...props
}: DiscordButtonProps) {
  if (!label && !emoji) return null;

  return (
    <Button
      type='button'
      size='sm'
      variant={
        buttonStyle === ButtonStyle.Secondary || buttonStyle === ButtonStyle.Link
          ? 'outline'
          : 'default'
      }
      className={cn(
        'max-w-full rounded-md py-0.75 px-2.75',
        ButtonStyleClass[buttonStyle],
        className,
      )}
      {...props}
    >
      {emoji && (
        <span className='flex shrink-0'>
          <DiscordButtonEmoji {...emoji} />
        </span>
      )}
      {label && <span className='truncate text-sm'>{label}</span>}
      {buttonStyle === ButtonStyle.Link && <ExternalLinkIcon className='ml-1' />}
    </Button>
  );
}

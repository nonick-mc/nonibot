import { type ReactNode, useContext } from 'react';
import { TooltipContent } from '@/components/ui/tooltip';
import { PreviewThemeContext } from './context';

export function PlaceholderTooltipContent({ children }: { children: ReactNode }) {
  const theme = useContext(PreviewThemeContext);
  return <TooltipContent className={theme}>{children}</TooltipContent>;
}

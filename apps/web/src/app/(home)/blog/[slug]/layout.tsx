import { Separator } from '@/components/ui/separator';
import { Footer } from '../../footer';

export default function Layout({ children }: LayoutProps<'/'>) {
  return (
    <>
      {children}
      <Separator />
      <Footer />
    </>
  );
}

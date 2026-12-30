import { notFound } from 'next/navigation';
import { blog } from '@/lib/source';
import { createOgImage } from '../../og-image';

export const dynamic = 'force-static';
export const dynamicParams = false;

export async function GET(_req: Request, { params }: RouteContext<'/og/blog/[slug]'>) {
  const { slug } = await params;
  const page = blog.getPage([slug]);
  if (!page) notFound();

  const { title, description } = page.data;
  return createOgImage({ title, description });
}

export function generateStaticParams() {
  return blog.getPages().map((page) => ({ slug: page.slugs[0] }));
}

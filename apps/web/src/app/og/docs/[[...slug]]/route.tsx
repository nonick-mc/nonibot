import { getBreadcrumbItems } from 'fumadocs-core/breadcrumb';
import { notFound } from 'next/navigation';
import { source } from '@/lib/source';
import { createOgImage } from '../../og-image';

export const dynamic = 'force-static';
export const dynamicParams = false;

export async function GET(_req: Request, { params }: RouteContext<'/og/docs/[[...slug]]'>) {
  const { slug } = await params;
  const page = source.getPage(slug);
  if (!page) notFound();

  const { title, description } = page.data;
  const category = getBreadcrumbItems(page.url, source.getPageTree(), { includeSeparator: true })
    .map(({ name }) => name)
    .find((name) => typeof name === 'string');

  return createOgImage({ category, title, description });
}

export function generateStaticParams() {
  return source.generateParams();
}

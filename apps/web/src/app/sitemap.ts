import type { MetadataRoute } from 'next';
import { blog, source } from '@/lib/source';

const BASE_URL = process.env.BETTER_AUTH_URL as string;

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: BASE_URL },
    { url: `${BASE_URL}/blog` },
    { url: `${BASE_URL}/tos` },
    { url: `${BASE_URL}/privacy-policy` },
    ...source.getPages().map((page) => ({
      url: `${BASE_URL}${page.url}`,
      lastModified: new Date(page.data.lastModified),
    })),
    ...blog.getPages().map((page) => ({
      url: `${BASE_URL}${page.url}`,
      lastModified: new Date(page.data.date),
    })),
  ];
}

import type { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: ['/api/', '/admin', '/dashboard', '/login', '/verify'],
    },
    sitemap: 'https://bot.nonick.net/sitemap.xml',
  };
}

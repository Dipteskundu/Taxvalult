import type { MetadataRoute } from 'next';
import { site } from '@/config/site';

export const dynamic = 'force-static';

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const publicPages = [
    { path: '/', priority: 1.0 },
    { path: '/about', priority: 0.8 },
    { path: '/contact', priority: 0.8 },
    { path: '/privacy', priority: 0.4 },
    { path: '/terms', priority: 0.4 },
    { path: '/login', priority: 0.6 },
    { path: '/register', priority: 0.7 },
  ];

  return publicPages.map((page) => ({
    url: `${site.url}${page.path}`,
    lastModified: now,
    changeFrequency: page.priority >= 0.8 ? 'monthly' : 'yearly',
    priority: page.priority,
  }));
}

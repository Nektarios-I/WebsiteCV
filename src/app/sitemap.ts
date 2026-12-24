import type { MetadataRoute } from 'next';

import { ROUTES, SITE } from '@/lib/constants';

export default function sitemap(): MetadataRoute.Sitemap {
  return Object.values(ROUTES).map((route) => ({
    url: new URL(route, SITE.url).toString(),
    lastModified: new Date(),
    changeFrequency: 'monthly',
    priority: route === ROUTES.HOME ? 1 : route === ROUTES.CV ? 0.9 : 0.6,
  }));
}

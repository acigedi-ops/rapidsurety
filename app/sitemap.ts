import type { MetadataRoute } from 'next';
import { bonds } from '@/lib/bonds';
import { site } from '@/lib/site';

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ['', '/get-quote', '/find-bond', '/learn', '/learn/how-to-get-a-surety-bond-in-washington-state', '/contact', '/become-agent', '/privacy', '/terms'];
  return [
    ...pages.map((p) => ({ url: site.url + p, changeFrequency: 'weekly' as const, priority: p === '' ? 1 : 0.7 })),
    ...bonds.map((b) => ({ url: `${site.url}/wa/${b.slug}`, changeFrequency: 'monthly' as const, priority: b.popular ? 0.9 : 0.6 })),
  ];
}

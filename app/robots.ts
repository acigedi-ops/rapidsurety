import type { MetadataRoute } from 'next';
import { site } from '@/lib/site';

// Search engines are kept out until ALLOW_INDEXING=true (set it when rapidsurety.com points here),
// so the preview URL never competes with the real domain.
export default function robots(): MetadataRoute.Robots {
  if (process.env.ALLOW_INDEXING !== 'true') return { rules: [{ userAgent: '*', disallow: '/' }] };
  return { rules: [{ userAgent: '*', allow: '/', disallow: ['/portal', '/account', '/api'] }], sitemap: `${site.url}/sitemap.xml` };
}

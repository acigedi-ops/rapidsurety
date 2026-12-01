import type { Metadata, Viewport } from 'next';
import { Inter, Fraunces } from 'next/font/google';
import { site } from '@/lib/site';
import './globals.css';

const sans = Inter({ subsets: ['latin'], variable: '--font-sans', display: 'swap' });
const serif = Fraunces({ subsets: ['latin'], weight: ['700', '800'], variable: '--font-serif', display: 'swap' });

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: 'Washington Surety Bonds Online | Rapid Surety', template: '%s | Rapid Surety' },
  description: 'Washington contractor, dealer, notary and license bonds. Apply in 5 minutes and get your quote by text in 20–30 minutes from a licensed agent.',
  openGraph: { siteName: 'Rapid Surety', type: 'website', locale: 'en_US' },
};

export const viewport: Viewport = { themeColor: '#18212f' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${sans.variable} ${serif.variable}`}>
      <body>{children}</body>
    </html>
  );
}

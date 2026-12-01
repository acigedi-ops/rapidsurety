import type { Metadata } from 'next';
export const metadata: Metadata = { title: 'Your account', robots: { index: false, follow: false } };
export default function AccountLayout({ children }: { children: React.ReactNode }) {
  return <div style={{ background: 'var(--bg-soft)', minHeight: '60vh', paddingBottom: 48 }}>{children}</div>;
}

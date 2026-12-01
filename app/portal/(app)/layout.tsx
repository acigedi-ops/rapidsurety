import Link from 'next/link';
import type { Metadata } from 'next';
import { requireStaff } from '@/lib/auth';
import { staffLogout } from '@/lib/actions/portal';
import { Logo } from '@/components/Icons';

export const metadata: Metadata = { title: 'Portal', robots: { index: false, follow: false } };

export default async function PortalLayout({ children }: { children: React.ReactNode }) {
  const u = await requireStaff();
  const admin = u.role === 'admin';
  return (
    <div className="portal">
      <aside className="portal-side">
        <Link href="/portal" style={{ textDecoration: 'none' }}><Logo light /></Link>
        <Link href="/portal">Pipeline</Link>
        <Link href="/portal/new">New application</Link>
        {admin && <Link href="/portal/agencies">Agencies</Link>}
        <Link href="/portal/settings">Settings</Link>
        <div className="who">
          <div style={{ color: '#fff', fontWeight: 600 }}>{u.name}</div>
          <div>{admin ? 'Admin' : u.agency_name}</div>
          <form action={staffLogout}><button className="link-btn" style={{ color: '#c3cfdc' }} type="submit">Sign out</button></form>
        </div>
      </aside>
      <div className="portal-main">{children}</div>
    </div>
  );
}

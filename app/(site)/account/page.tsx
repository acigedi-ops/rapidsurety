import Link from 'next/link';
import { requireClient } from '@/lib/auth';
import { q } from '@/lib/db';
import { clientLogout } from '@/lib/actions/account';
import { statusLabel, fmtDate, type Status } from '@/lib/status';

export default async function Account() {
  const c = await requireClient();
  const apps = await q<{ ref: string; bond_name: string; status: Status; submitted_at: string; expiry_date: string | null; filed_with: string | null; filed_at: string | null }>(
    `select a.ref, a.bond_name, a.status, a.submitted_at, b.expiry_date, b.filed_with, b.filed_at
       from applications a left join bonds_issued b on b.application_id = a.id where a.client_id = $1 order by a.submitted_at desc`,
    [c.id],
  );
  return (
    <div className="wrap" style={{ paddingTop: 32 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
        <div><h1 style={{ fontFamily: 'var(--sans)', fontSize: '1.6rem', marginBottom: 2 }}>{c.business_name}</h1><p className="muted small" style={{ margin: 0 }}>Signed in as {c.contact_name} · {c.email}</p></div>
        <form action={clientLogout}><button className="btn btn-outline btn-sm" type="submit">Sign out</button></form>
      </div>
      <div style={{ display: 'grid', gap: 12, marginTop: 24 }}>
        {apps.map((a) => (
          <Link key={a.ref} href={`/account/${a.ref}`} className="panel" style={{ display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap', textDecoration: 'none', color: 'inherit', marginBottom: 0 }}>
            <div>
              <strong>{a.bond_name}</strong>
              <div className="small muted">{a.ref} · applied {fmtDate(a.submitted_at)}{a.filed_at ? ` · filed with ${a.filed_with || 'the agency'} ${fmtDate(a.filed_at)}` : ''}{a.expiry_date ? ` · expires ${fmtDate(a.expiry_date)}` : ''}</div>
            </div>
            <span className={`badge badge-${a.status}`}>{statusLabel[a.status]}</span>
          </Link>
        ))}
        {!apps.length && <p className="empty">No applications yet. <Link href="/get-quote">Start one</Link>.</p>}
      </div>
      <p className="small muted" style={{ marginTop: 24 }}>Need a new bond? <Link href="/get-quote">Start an application</Link>. Questions? Call (800) 700-9181.</p>
    </div>
  );
}

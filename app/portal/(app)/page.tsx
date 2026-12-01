import Link from 'next/link';
import { requireStaff, agencyScope } from '@/lib/auth';
import { q, one } from '@/lib/db';
import { site } from '@/lib/site';
import { STATUSES, statusLabel, fmtDateTime, type Status } from '@/lib/status';

type Row = { id: string; ref: string; status: Status; bond_name: string; business_name: string; contact_name: string; agency_name: string | null; submitted_at: string; updated_at: string };

const VIEWS: { key: string; label: string; statuses: Status[] }[] = [
  { key: 'open', label: 'Needs action', statuses: ['submitted', 'in_review', 'info_requested', 'accepted', 'paid'] },
  { key: 'quoted', label: 'Waiting on client', statuses: ['quoted'] },
  { key: 'done', label: 'Issued & filed', statuses: ['issued', 'filed'] },
  { key: 'closed', label: 'Declined / withdrawn', statuses: ['declined', 'withdrawn'] },
  { key: 'all', label: 'All', statuses: [...STATUSES] },
];

export default async function Pipeline({ searchParams }: { searchParams: Promise<{ view?: string; q?: string }> }) {
  const u = await requireStaff();
  const sp = await searchParams;
  const view = VIEWS.find((v) => v.key === sp.view) || VIEWS[0];
  const term = (sp.q || '').trim();
  const scope = agencyScope(u);
  const rows = await q<Row>(
    `select a.id, a.ref, a.status, a.bond_name, c.business_name, c.contact_name, ag.name as agency_name, a.submitted_at, a.updated_at
       from applications a join clients c on c.id = a.client_id left join agencies ag on ag.id = a.agency_id
      where ($1::uuid is null or a.agency_id = $1) and a.status = any($2)
        and ($3 = '' or a.ref ilike '%' || $3 || '%' or c.business_name ilike '%' || $3 || '%' or c.contact_name ilike '%' || $3 || '%' or c.email ilike '%' || $3 || '%')
      order by a.updated_at desc limit 200`,
    [scope, view.statuses, term],
  );
  const stats = await one<{ open: string; quoted: string; issued_30: string; total: string }>(
    `select count(*) filter (where status in ('submitted','in_review','info_requested','accepted','paid')) as open,
            count(*) filter (where status = 'quoted') as quoted,
            count(*) filter (where status in ('issued','filed') and updated_at > now() - interval '30 days') as issued_30,
            count(*) as total
       from applications where ($1::uuid is null or agency_id = $1)`,
    [scope],
  );
  const agency = u.role === 'agency' ? await one<{ slug: string }>('select slug from agencies where id = $1', [u.agency_id]) : null;
  return (
    <>
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
        <h1 style={{ margin: 0 }}>Pipeline</h1>
        <Link className="btn btn-primary btn-sm" href="/portal/new">+ New application</Link>
      </div>
      {agency && (
        <div className="panel" style={{ marginTop: 16 }}>
          <strong>Your client application link</strong>
          <p className="small muted" style={{ margin: '4px 0 8px' }}>Send this to clients. Every application from it is credited to your agency.</p>
          <code style={{ userSelect: 'all', wordBreak: 'break-all' }}>{site.url}/get-quote?agency={agency.slug}</code>
        </div>
      )}
      <div className="stat-row" style={{ marginTop: 16 }}>
        <div className="stat"><span>Needs action</span><strong>{stats?.open}</strong></div>
        <div className="stat"><span>Waiting on client</span><strong>{stats?.quoted}</strong></div>
        <div className="stat"><span>Issued, last 30 days</span><strong>{stats?.issued_30}</strong></div>
        <div className="stat"><span>All applications</span><strong>{stats?.total}</strong></div>
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap', alignItems: 'start' }}>
        <nav className="tabs" aria-label="Views">
          {VIEWS.map((v) => <Link key={v.key} href={`/portal?view=${v.key}`} aria-current={v.key === view.key ? 'true' : undefined}>{v.label}</Link>)}
        </nav>
        <form method="get" style={{ display: 'flex', gap: 8 }}>
          <input type="hidden" name="view" value={view.key} />
          <input name="q" defaultValue={term} placeholder="Search name, email, ref" className="search" style={{ margin: 0, padding: '8px 12px', width: 240 }} />
        </form>
      </div>
      <div className="table-wrap">
        <table className="table">
          <thead><tr><th>Ref</th><th>Business</th><th>Bond</th>{u.role === 'admin' && <th>Agency</th>}<th>Status</th><th>Submitted</th><th>Updated</th></tr></thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id}>
                <td><Link href={`/portal/applications/${r.id}`}>{r.ref}</Link></td>
                <td><Link href={`/portal/applications/${r.id}`}>{r.business_name}</Link><div className="small muted">{r.contact_name}</div></td>
                <td>{r.bond_name}</td>
                {u.role === 'admin' && <td>{r.agency_name || <span className="muted">Direct</span>}</td>}
                <td><span className={`badge badge-${r.status}`}>{statusLabel[r.status]}</span></td>
                <td className="small">{fmtDateTime(r.submitted_at)}</td>
                <td className="small">{fmtDateTime(r.updated_at)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {!rows.length && <p className="empty">Nothing here{term ? ` matching “${term}”` : ''}.</p>}
      </div>
    </>
  );
}

import { requireStaff } from '@/lib/auth';
import { q } from '@/lib/db';
import { site } from '@/lib/site';
import { fmtDate } from '@/lib/status';
import ActionForm from '@/components/ActionForm';
import { createAgency, setAgencyStatus, dismissRequest } from '@/lib/actions/portal';

type Agency = { id: string; name: string; slug: string; contact_name: string; email: string; phone: string | null; commission_pct: string; status: string; apps: string; issued: string; created_at: string };
type Req = { id: string; data: Record<string, string>; created_at: string };

export default async function Agencies() {
  await requireStaff('admin');
  const [agencies, requests] = await Promise.all([
    q<Agency>(`select ag.*, (select count(*) from applications a where a.agency_id = ag.id) as apps,
                      (select count(*) from applications a where a.agency_id = ag.id and a.status in ('issued','filed')) as issued
                 from agencies ag order by ag.created_at desc`),
    q<Req>(`select id, data, created_at from agency_requests where status = 'new' order by created_at desc`),
  ]);
  return (
    <>
      <h1>Partner agencies</h1>
      {requests.length > 0 && (
        <div className="panel">
          <h2>New partner requests ({requests.length})</h2>
          {requests.map((r) => (
            <div key={r.id} style={{ borderTop: '1px solid var(--line)', paddingTop: 12, marginTop: 12 }}>
              <strong>{r.data.agency}</strong> <span className="small muted">· {fmtDate(r.created_at)}</span>
              <div className="small">{r.data.name} · {r.data.email} · {r.data.phone} · {r.data.state} · license {r.data.license || '—'} · volume {r.data.volume || '—'}</div>
              {r.data.notes && <p className="small muted" style={{ margin: '4px 0' }}>{r.data.notes}</p>}
              <details style={{ marginTop: 8 }}>
                <summary className="small" style={{ cursor: 'pointer', fontWeight: 600 }}>Approve and create portal login</summary>
                <div style={{ marginTop: 8 }}>
                  <ActionForm action={createAgency} submitLabel="Approve agency" resetOnSuccess={false}>
                    <input type="hidden" name="request_id" value={r.id} />
                    <div className="field-row">
                      <div className="field"><label>Agency name</label><input name="name" defaultValue={r.data.agency} required /></div>
                      <div className="field"><label>Contact name</label><input name="contact_name" defaultValue={r.data.name} required /></div>
                    </div>
                    <div className="field-row">
                      <div className="field"><label>Login email</label><input name="email" type="email" defaultValue={r.data.email} required /></div>
                      <div className="field"><label>Phone</label><input name="phone" defaultValue={r.data.phone} /></div>
                    </div>
                    <div className="field-row">
                      <div className="field"><label>License #</label><input name="license_number" defaultValue={r.data.license} /></div>
                      <div className="field"><label>Agency commission share %</label><input name="commission_pct" inputMode="decimal" defaultValue="0" /></div>
                    </div>
                  </ActionForm>
                </div>
              </details>
              <form action={dismissRequest.bind(null, r.id)} style={{ marginTop: 6 }}><button className="link-btn small" type="submit">Dismiss request</button></form>
            </div>
          ))}
        </div>
      )}
      <div className="table-wrap" style={{ marginBottom: 20 }}>
        <table className="table">
          <thead><tr><th>Agency</th><th>Contact</th><th>Application link</th><th>Apps</th><th>Issued</th><th>Share</th><th>Status</th><th /></tr></thead>
          <tbody>{agencies.map((a) => (
            <tr key={a.id}>
              <td><strong>{a.name}</strong><div className="small muted">since {fmtDate(a.created_at)}</div></td>
              <td className="small">{a.contact_name}<br />{a.email}<br />{a.phone}</td>
              <td className="small"><code style={{ userSelect: 'all' }}>{site.url}/get-quote?agency={a.slug}</code></td>
              <td>{a.apps}</td><td>{a.issued}</td><td>{Number(a.commission_pct)}%</td>
              <td><span className={`badge badge-${a.status}`}>{a.status}</span></td>
              <td>
                <form action={setAgencyStatus.bind(null, a.id, a.status === 'active' ? 'suspended' : 'active')}>
                  <button className="link-btn small" type="submit">{a.status === 'active' ? 'Suspend' : 'Activate'}</button>
                </form>
              </td>
            </tr>
          ))}</tbody>
        </table>
        {!agencies.length && <p className="empty">No partner agencies yet. Approve a request above, or add one below.</p>}
      </div>
      <div className="panel">
        <h2>Add an agency manually</h2>
        <ActionForm action={createAgency} submitLabel="Create agency and login" resetOnSuccess={false}>
          <div className="field-row">
            <div className="field"><label htmlFor="n">Agency name</label><input id="n" name="name" required /></div>
            <div className="field"><label htmlFor="cn">Contact name</label><input id="cn" name="contact_name" required /></div>
          </div>
          <div className="field-row">
            <div className="field"><label htmlFor="em">Login email</label><input id="em" name="email" type="email" required /></div>
            <div className="field"><label htmlFor="ph">Phone</label><input id="ph" name="phone" /></div>
          </div>
          <div className="field-row">
            <div className="field"><label htmlFor="li">License #</label><input id="li" name="license_number" /></div>
            <div className="field"><label htmlFor="cp">Agency commission share %</label><input id="cp" name="commission_pct" inputMode="decimal" defaultValue="0" /></div>
          </div>
        </ActionForm>
      </div>
    </>
  );
}

import Link from 'next/link';
import { notFound } from 'next/navigation';
import { requireClient } from '@/lib/auth';
import { one, q } from '@/lib/db';
import { acceptQuote } from '@/lib/actions/account';
import { clientSteps, stepIndex, statusLabel, fmtDate, fmtDateTime, money, type Status } from '@/lib/status';
import { site } from '@/lib/site';

export default async function AccountApplication({ params }: { params: Promise<{ ref: string }> }) {
  const c = await requireClient();
  const { ref } = await params;
  const app = await one<{ id: string; ref: string; bond_name: string; bond_amount: string | null; status: Status; submitted_at: string }>(
    'select id, ref, bond_name, bond_amount, status, submitted_at from applications where ref = $1 and client_id = $2', [ref, c.id],
  );
  if (!app) notFound();
  const [events, quotes, docs, bond] = await Promise.all([
    q<{ id: number; body: string; created_at: string }>('select id, body, created_at from events where application_id = $1 and client_visible order by created_at desc', [app.id]),
    q<{ id: string; carrier: string; premium_cents: number; fee_cents: number; term_months: number; notes: string | null; status: string }>(`select id, carrier, premium_cents, fee_cents, term_months, notes, status from quotes where application_id = $1 and status <> 'draft' order by premium_cents`, [app.id]),
    q<{ id: string; filename: string; kind: string; created_at: string }>('select id, filename, kind, created_at from documents where application_id = $1 and client_visible order by created_at desc', [app.id]),
    one<{ bond_number: string | null; carrier: string | null; effective_date: string | null; expiry_date: string | null; filed_with: string | null; filing_method: string | null; filed_at: string | null; filing_confirmation: string | null }>('select * from bonds_issued where application_id = $1', [app.id]),
  ]);
  const current = stepIndex(app.status);
  const closed = app.status === 'declined' || app.status === 'withdrawn';
  const docLabel: Record<string, string> = { bond: 'Bond', indemnity: 'Signed indemnity agreement', receipt: 'Receipt', power_of_attorney: 'Power of attorney', other: 'Document' };
  const methodText: Record<string, string> = { 'e-filed': 'filed electronically', emailed: 'emailed', mailed: 'mailed', 'client-filed': 'filed by you' };

  return (
    <div className="wrap" style={{ paddingTop: 24 }}>
      <p className="small"><Link href="/account">← All my bonds</Link></p>
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
        <div><h1 style={{ fontFamily: 'var(--sans)', fontSize: '1.6rem', marginBottom: 2 }}>{app.bond_name}</h1><p className="muted small" style={{ margin: 0 }}>{app.ref}{app.bond_amount ? ` · ${app.bond_amount}` : ''} · applied {fmtDateTime(app.submitted_at)}</p></div>
        <span className={`badge badge-${app.status}`} style={{ fontSize: '0.9rem', padding: '6px 12px' }}>{statusLabel[app.status]}</span>
      </div>

      <div className="detail-grid" style={{ marginTop: 20 }}>
        <div>
          {app.status === 'info_requested' && <div className="alert alert-warn" style={{ marginBottom: 16 }}>We need a little more information to finish your quote. See the latest update below, or call <a href={site.phoneHref}>{site.phone}</a>.</div>}

          {quotes.length > 0 && (
            <div className="panel">
              <h2>{app.status === 'quoted' ? 'Your quote is ready' : 'Your quote'}</h2>
              <div className="grid-2">
                {quotes.map((x) => (
                  <div key={x.id} className="quote-card" style={x.status === 'accepted' ? { borderColor: 'var(--green)', background: 'var(--green-soft)' } : undefined}>
                    <span className="small muted">{x.carrier}</span>
                    <span className="price">{money(x.premium_cents + x.fee_cents)}</span>
                    <span className="small">{money(x.premium_cents)} premium{x.fee_cents ? ` + ${money(x.fee_cents)} fee` : ''} · {x.term_months}-month term</span>
                    {x.notes && <span className="small muted">{x.notes}</span>}
                    {x.status === 'sent' && app.status === 'quoted' && (
                      <form action={acceptQuote.bind(null, x.id)} style={{ marginTop: 8 }}><button className="btn btn-primary" type="submit" style={{ width: '100%' }}>Accept this quote</button></form>
                    )}
                    {x.status === 'accepted' && <strong className="small" style={{ color: 'var(--green)' }}>✓ Accepted. We&apos;ll text you payment and e-sign links shortly.</strong>}
                  </div>
                ))}
              </div>
            </div>
          )}

          {(bond?.bond_number || bond?.filed_at) && (
            <div className="panel">
              <h2>Your bond</h2>
              <dl className="kv">
                {bond.bond_number && <><dt>Bond number</dt><dd>{bond.bond_number}</dd></>}
                {bond.carrier && <><dt>Surety</dt><dd>{bond.carrier}</dd></>}
                {bond.effective_date && <><dt>Effective</dt><dd>{fmtDate(bond.effective_date)}</dd></>}
                {bond.expiry_date && <><dt>Expires</dt><dd>{fmtDate(bond.expiry_date)}</dd></>}
                <dt>Filed with the state</dt>
                <dd>{bond.filed_at ? <><strong style={{ color: 'var(--green)' }}>Yes</strong>, {methodText[bond.filing_method || ''] || 'filed'} with {bond.filed_with || 'the agency'} on {fmtDate(bond.filed_at)}{bond.filing_confirmation ? ` (confirmation ${bond.filing_confirmation})` : ''}</> : 'Not yet'}</dd>
              </dl>
            </div>
          )}

          <div className="panel">
            <h2>Documents</h2>
            {docs.length ? (
              <ul className="doc-list">{docs.map((d) => (
                <li key={d.id}><span>{docLabel[d.kind] || 'Document'}<br /><span className="small muted">{d.filename} · {fmtDate(d.created_at)}</span></span><a className="btn btn-outline btn-sm" href={`/api/documents/${d.id}`}>Download</a></li>
              ))}</ul>
            ) : <p className="muted small" style={{ margin: 0 }}>Your bond and signed documents will appear here once they&apos;re ready. You can download them any time.</p>}
          </div>

          <div className="panel">
            <h2>Updates</h2>
            <ul className="timeline">
              {events.map((e) => <li key={e.id} className="done"><div>{e.body}</div><time>{fmtDateTime(e.created_at)}</time></li>)}
            </ul>
          </div>
        </div>

        <div>
          <div className="panel">
            <h2>Progress</h2>
            {closed ? <p className="muted small">This application was {app.status}. Questions? Call {site.phone}.</p> : (
              <ul className="timeline">
                {clientSteps.map((s, i) => <li key={s.status} className={i < current ? 'done' : i === current ? 'current' : ''}><div style={{ fontWeight: i === current ? 700 : 400 }}>{s.label}</div></li>)}
              </ul>
            )}
          </div>
          <div className="panel">
            <h2>Questions?</h2>
            <p className="small" style={{ margin: 0 }}>Call or text <a href={site.phoneHref}>{site.phone}</a> or email <a href={`mailto:${site.email}`}>{site.email}</a>. Mention reference {app.ref}.</p>
          </div>
        </div>
      </div>
    </div>
  );
}

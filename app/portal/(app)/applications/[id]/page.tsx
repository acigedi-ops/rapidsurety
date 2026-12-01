import Link from 'next/link';
import { Fragment } from 'react';
import { notFound } from 'next/navigation';
import { requireStaff, agencyScope } from '@/lib/auth';
import { one, q } from '@/lib/db';
import { site } from '@/lib/site';
import { STATUSES, statusLabel, fmtDate, fmtDateTime, money, type Status } from '@/lib/status';
import ActionForm from '@/components/ActionForm';
import RevealSensitive from '@/components/RevealSensitive';
import { addNote, changeStatus, addQuote, deleteQuote, sendQuotes, uploadDocument, deleteDocument, saveBond, assignToMe } from '@/lib/actions/portal';

type App = {
  id: string; ref: string; status: Status; bond_name: string; bond_amount: string | null; source: string | null; submitted_at: string;
  data: { bondOther?: string; business: Record<string, string>; owners: Record<string, string | boolean>[]; details: Record<string, string>; contact: { name: string; email: string; phone: string; smsOk: boolean }; consents: Record<string, unknown> };
  business_name: string; contact_name: string; email: string; phone: string; agency_name: string | null; assignee: string | null;
};

const Kv = ({ rows }: { rows: [string, React.ReactNode][] }) => (
  <dl className="kv">{rows.filter(([, v]) => v !== '' && v !== null && v !== undefined).map(([k, v]) => <Fragment key={k}><dt>{k}</dt><dd>{v}</dd></Fragment>)}</dl>
);

export default async function ApplicationDetail({ params }: { params: Promise<{ id: string }> }) {
  const u = await requireStaff();
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/.test(id)) notFound();
  const admin = u.role === 'admin';
  const app = await one<App>(
    `select a.id, a.ref, a.status, a.bond_name, a.bond_amount, a.source, a.submitted_at, a.data,
            c.business_name, c.contact_name, c.email, c.phone, ag.name as agency_name, us.name as assignee
       from applications a join clients c on c.id = a.client_id left join agencies ag on ag.id = a.agency_id left join users us on us.id = a.assigned_to
      where a.id = $1 and ($2::uuid is null or a.agency_id = $2)`,
    [id, agencyScope(u)],
  );
  if (!app) notFound();
  const [events, quotes, docs, bond] = await Promise.all([
    q<{ id: number; kind: string; status: Status | null; body: string; client_visible: boolean; actor_label: string; created_at: string }>('select id, kind, status, body, client_visible, actor_label, created_at from events where application_id = $1 order by created_at desc', [id]),
    q<{ id: string; carrier: string; market: string | null; premium_cents: number; fee_cents: number; term_months: number; notes: string | null; status: string; sent_at: string | null; accepted_at: string | null }>('select id, carrier, market, premium_cents, fee_cents, term_months, notes, status, sent_at, accepted_at from quotes where application_id = $1 order by created_at', [id]),
    q<{ id: string; kind: string; filename: string; size_bytes: number; client_visible: boolean; created_at: string }>('select id, kind, filename, size_bytes, client_visible, created_at from documents where application_id = $1 order by created_at desc', [id]),
    one<{ bond_number: string | null; carrier: string | null; effective_date: string | null; expiry_date: string | null; filed_with: string | null; filing_method: string | null; filed_at: string | null; filing_confirmation: string | null }>('select * from bonds_issued where application_id = $1', [id]),
  ]);
  const d = app.data;
  const drafts = quotes.filter((x) => x.status === 'draft');
  const isoDate = (v: string | null) => (v ? new Date(v).toISOString().slice(0, 10) : '');
  const visibleEvents = admin ? events : events.filter((e) => e.kind !== 'view_sensitive');

  return (
    <>
      <p className="small"><Link href="/portal">← Pipeline</Link></p>
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
        <div>
          <h1 style={{ marginBottom: 4 }}>{app.business_name}</h1>
          <div className="muted small">{app.ref} · {app.bond_name}{app.bond_amount ? ` · ${app.bond_amount}` : ''} · {app.agency_name ? `via ${app.agency_name}` : 'Direct'} · submitted {fmtDateTime(app.submitted_at)}</div>
        </div>
        <span className={`badge badge-${app.status}`} style={{ fontSize: '0.9rem', padding: '6px 12px' }}>{statusLabel[app.status]}</span>
      </div>

      <div className="detail-grid" style={{ marginTop: 20 }}>
        <div>
          {admin && (
            <div className="panel">
              <h2>Status</h2>
              <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'end' }}>
                <ActionForm key={app.status} action={changeStatus.bind(null, id)} submitLabel="Update status" inline>
                  <div className="field"><label htmlFor="status">Set status</label>
                    <select id="status" name="status" defaultValue={app.status}>{STATUSES.map((s) => <option key={s} value={s}>{statusLabel[s]}</option>)}</select>
                  </div>
                  <div className="field" style={{ minWidth: 240 }}><label htmlFor="note">Message to client <span className="muted">(optional)</span></label><input id="note" name="note" placeholder="Shown on their timeline" /></div>
                </ActionForm>
                {!app.assignee && <form action={assignToMe.bind(null, id)}><button className="btn btn-outline btn-sm" type="submit">Assign to me &amp; start review</button></form>}
              </div>
              <p className="small muted" style={{ marginBottom: 0 }}>Choosing “Info needed” texts and emails the client your message. Assigned to: {app.assignee || 'nobody yet'}.</p>
            </div>
          )}

          <div className="panel">
            <h2>Quotes</h2>
            {quotes.length > 0 && (
              <div className="table-wrap" style={{ marginBottom: 12 }}>
                <table className="table">
                  <thead><tr><th>Carrier</th><th>Premium</th><th>Fee</th><th>Term</th><th>Status</th>{admin && <th />}</tr></thead>
                  <tbody>{quotes.map((x) => (
                    <tr key={x.id}>
                      <td>{x.carrier}{x.market && <div className="small muted">via {x.market}</div>}{x.notes && <div className="small muted">{x.notes}</div>}</td>
                      <td>{money(x.premium_cents)}</td><td>{money(x.fee_cents)}</td><td>{x.term_months} mo</td>
                      <td><span className={`badge badge-${x.status === 'accepted' ? 'paid' : x.status === 'sent' ? 'quoted' : 'pending'}`}>{x.status}</span>{x.accepted_at && <div className="small muted">{fmtDateTime(x.accepted_at)}</div>}</td>
                      {admin && <td>{x.status === 'draft' && <form action={deleteQuote.bind(null, id, x.id)}><button className="link-btn small" type="submit">Remove</button></form>}</td>}
                    </tr>
                  ))}</tbody>
                </table>
              </div>
            )}
            {!quotes.length && <p className="muted small">No quotes yet.</p>}
            {admin && (
              <>
                <ActionForm action={addQuote.bind(null, id)} submitLabel="Add quote option" inline>
                  <div className="field"><label htmlFor="market">Market</label><select id="market" name="market" defaultValue="" style={{ width: 160 }}><option value="">Direct</option>{site.markets.map((m) => <option key={m}>{m}</option>)}</select></div>
                  <div className="field"><label htmlFor="carrier">Carrier</label><input id="carrier" name="carrier" required style={{ width: 160 }} /></div>
                  <div className="field"><label htmlFor="premium">Premium $</label><input id="premium" name="premium" inputMode="decimal" required style={{ width: 110 }} /></div>
                  <div className="field"><label htmlFor="fee">Fee $</label><input id="fee" name="fee" inputMode="decimal" defaultValue="0" style={{ width: 90 }} /></div>
                  <div className="field"><label htmlFor="term">Term (mo)</label><input id="term" name="term" inputMode="numeric" defaultValue="12" style={{ width: 80 }} /></div>
                  <div className="field"><label htmlFor="qnotes">Note</label><input id="qnotes" name="notes" style={{ width: 180 }} /></div>
                </ActionForm>
                {drafts.length > 0 && (
                  <form action={sendQuotes.bind(null, id)} style={{ marginTop: 12 }}>
                    <button className="btn btn-primary" type="submit">Send {drafts.length} quote{drafts.length > 1 ? 's' : ''} to client by text &amp; email</button>
                  </form>
                )}
              </>
            )}
          </div>

          <div className="panel">
            <h2>Bond &amp; filing</h2>
            {admin ? (
              <ActionForm action={saveBond.bind(null, id)} submitLabel="Save bond details" resetOnSuccess={false}>
                <div className="field-row">
                  <div className="field"><label htmlFor="bond_number">Bond number</label><input id="bond_number" name="bond_number" defaultValue={bond?.bond_number || ''} /></div>
                  <div className="field"><label htmlFor="bcarrier">Carrier</label><input id="bcarrier" name="carrier" defaultValue={bond?.carrier || quotes.find((x) => x.status === 'accepted')?.carrier || ''} /></div>
                </div>
                <div className="field-row">
                  <div className="field"><label htmlFor="effective_date">Effective date</label><input id="effective_date" name="effective_date" type="date" defaultValue={isoDate(bond?.effective_date ?? null)} /></div>
                  <div className="field"><label htmlFor="expiry_date">Expiration date</label><input id="expiry_date" name="expiry_date" type="date" defaultValue={isoDate(bond?.expiry_date ?? null)} /></div>
                </div>
                <div className="field-row">
                  <div className="field"><label htmlFor="filed_with">Filed with</label><input id="filed_with" name="filed_with" placeholder="WA L&I" defaultValue={bond?.filed_with || ''} /></div>
                  <div className="field"><label htmlFor="filing_method">How</label>
                    <select id="filing_method" name="filing_method" defaultValue={bond?.filing_method || ''}><option value="">—</option><option value="e-filed">E-filed</option><option value="emailed">Emailed</option><option value="mailed">Mailed</option><option value="client-filed">Client filed it</option></select>
                  </div>
                </div>
                <div className="field-row">
                  <div className="field"><label htmlFor="filed_at">Filing date</label><input id="filed_at" name="filed_at" type="date" defaultValue={isoDate(bond?.filed_at ?? null)} /></div>
                  <div className="field"><label htmlFor="filing_confirmation">Confirmation #</label><input id="filing_confirmation" name="filing_confirmation" defaultValue={bond?.filing_confirmation || ''} /></div>
                </div>
                <p className="small muted" style={{ margin: 0 }}>Entering a filing date the first time marks the bond Filed and notifies the client.</p>
              </ActionForm>
            ) : bond ? (
              <Kv rows={[['Bond number', bond.bond_number], ['Carrier', bond.carrier], ['Effective', fmtDate(bond.effective_date)], ['Expires', fmtDate(bond.expiry_date)], ['Filed with', bond.filed_with], ['How', bond.filing_method], ['Filed on', fmtDate(bond.filed_at)], ['Confirmation', bond.filing_confirmation]]} />
            ) : <p className="muted small">Not issued yet.</p>}
          </div>

          <div className="panel">
            <h2>Application</h2>
            <h3 className="small muted" style={{ textTransform: 'uppercase', letterSpacing: '0.05em' }}>Business</h3>
            <Kv rows={[['Legal name', d.business.legalName], ['DBA', d.business.dba], ['Type', d.business.entity], ['UBI', d.business.ubi], ['Address', `${d.business.address}, ${d.business.city}, ${d.business.state} ${d.business.zip}`], ['Years in business', d.business.years], ['License #', d.business.license]]} />
            <h3 className="small muted" style={{ textTransform: 'uppercase', letterSpacing: '0.05em', marginTop: 16 }}>Owners</h3>
            {d.owners.map((o, i) => (
              <div key={i} style={{ marginBottom: 10 }}>
                <Kv rows={[['Name', String(o.name)], ['Title', String(o.title || '')], ['Ownership', o.ownership ? `${o.ownership}%` : ''], ['Home address', String(o.address || '')], ['SSN', o.ssnLast4 ? `•••-••-${o.ssnLast4}` : 'Not provided'], ['DOB', o.hasDob ? 'Provided' : 'Not provided']]} />
              </div>
            ))}
            {admin && <RevealSensitive id={id} names={d.owners.map((o) => String(o.name))} />}
            <h3 className="small muted" style={{ textTransform: 'uppercase', letterSpacing: '0.05em', marginTop: 16 }}>Bond details</h3>
            <Kv rows={[['What they need', d.bondOther], ['New / renewal', d.details.renewal], ['Needed by', d.details.neededBy], ['Amount', d.details.amount], ['Contract amount', d.details.contractAmount], ['Project', d.details.projectName], ['Obligee', d.details.obligeeName], ['Notes', d.details.notes]]} />
            <h3 className="small muted" style={{ textTransform: 'uppercase', letterSpacing: '0.05em', marginTop: 16 }}>Consents</h3>
            <Kv rows={[['Accurate', d.consents.accurate ? 'Yes' : 'No'], ['Credit check', d.consents.credit ? 'Authorized' : 'Not authorized'], ['Terms', d.consents.terms ? 'Accepted' : 'No'], ['Texts', d.contact.smsOk ? 'Opted in' : 'Opted out'], ['Signed at', fmtDateTime(String(d.consents.at || ''))], ['Source', app.source]]} />
          </div>
        </div>

        <div>
          <div className="panel">
            <h2>Client</h2>
            <Kv rows={[['Contact', app.contact_name], ['Email', <a key="e" href={`mailto:${app.email}`}>{app.email}</a>], ['Phone', <a key="p" href={`tel:${app.phone}`}>{app.phone}</a>]]} />
          </div>
          <div className="panel">
            <h2>Documents</h2>
            {docs.length ? (
              <ul className="doc-list">{docs.map((doc) => (
                <li key={doc.id}>
                  <span><a href={`/api/documents/${doc.id}`}>{doc.filename}</a><br /><span className="small muted">{doc.kind} · {Math.ceil(doc.size_bytes / 1024)} KB · {doc.client_visible ? 'client can see' : 'internal'}</span></span>
                  {admin && <form action={deleteDocument.bind(null, id, doc.id)}><button className="link-btn small" type="submit">Delete</button></form>}
                </li>
              ))}</ul>
            ) : <p className="muted small">No documents yet.</p>}
            <div style={{ marginTop: 12 }}>
              <ActionForm action={uploadDocument.bind(null, id)} submitLabel="Upload">
                <div className="field"><label htmlFor="file">File (PDF, image or Word, max 10 MB)</label><input id="file" name="file" type="file" required accept=".pdf,.png,.jpg,.jpeg,.docx" /></div>
                <div className="field"><label htmlFor="kind">Type</label>
                  <select id="kind" name="kind" defaultValue="bond"><option value="bond">Issued bond</option><option value="indemnity">Signed indemnity</option><option value="power_of_attorney">Power of attorney</option><option value="receipt">Receipt</option><option value="other">Other</option></select>
                </div>
                <label className="check"><input type="checkbox" name="client_visible" defaultChecked /> <span>Client can download it</span></label>
              </ActionForm>
            </div>
          </div>
          <div className="panel">
            <h2>Activity</h2>
            <ActionForm action={addNote.bind(null, id)} submitLabel="Add internal note">
              <div className="field"><label htmlFor="body" className="sr-only">Note</label><textarea id="body" name="body" rows={2} placeholder="Internal note (client does not see it)" /></div>
            </ActionForm>
            <ul className="timeline" style={{ marginTop: 16 }}>
              {visibleEvents.map((e) => (
                <li key={e.id} className={e.kind === 'status' ? 'done' : ''}>
                  <div>{e.body}</div>
                  <time>{fmtDateTime(e.created_at)}</time>
                  <span className="who">{e.actor_label}{e.client_visible ? ' · client sees this' : ''}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </>
  );
}

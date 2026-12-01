'use client';
import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { bonds, bondBySlug, categories } from '@/lib/bonds';
import { submitApplication, type ApplyInput } from '@/lib/actions/apply';

type Owner = { name: string; title: string; ownership: string; address: string; dob: string; ssn: string };
type State = {
  bond: string; bondOther: string;
  business: { legalName: string; dba: string; entity: string; ubi: string; address: string; city: string; state: string; zip: string; years: string; license: string };
  owners: Owner[];
  details: { neededBy: string; amount: string; contractAmount: string; projectName: string; obligeeName: string; renewal: string; notes: string };
  contact: { name: string; email: string; phone: string; smsOk: boolean };
  consents: { accurate: boolean; credit: boolean; terms: boolean };
};

const emptyOwner: Owner = { name: '', title: '', ownership: '', address: '', dob: '', ssn: '' };
const initial: State = {
  bond: '', bondOther: '',
  business: { legalName: '', dba: '', entity: '', ubi: '', address: '', city: '', state: 'WA', zip: '', years: '', license: '' },
  owners: [{ ...emptyOwner }],
  details: { neededBy: '', amount: '', contractAmount: '', projectName: '', obligeeName: '', renewal: 'new', notes: '' },
  contact: { name: '', email: '', phone: '', smsOk: true },
  consents: { accurate: false, credit: false, terms: false },
};
const STEPS = ['Bond', 'Business', 'Owners', 'Bond details', 'Contact & submit'];
const DRAFT_KEY = 'rs-application-draft';

export default function ApplyWizard({ initialBond = '', agency = '', staffMode = false }: { initialBond?: string; agency?: string; staffMode?: boolean }) {
  const [s, setS] = useState<State>({ ...initial, bond: initialBond });
  const [step, setStep] = useState(initialBond ? 1 : 0);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<string | null>(null);
  const [showAll, setShowAll] = useState(false);

  // Restore an unfinished application (never the SSN / DOB, which are not saved in the browser)
  useEffect(() => {
    if (staffMode) return;
    try {
      const raw = localStorage.getItem(DRAFT_KEY);
      if (raw) {
        const saved = JSON.parse(raw) as { s: State; step: number };
        setS({ ...saved.s, bond: initialBond || saved.s.bond });
        setStep(initialBond && !saved.s.bond ? 1 : saved.step);
      }
    } catch { /* ignore */ }
  }, [initialBond, staffMode]);
  useEffect(() => {
    if (staffMode || done) return;
    try {
      const safe = { ...s, owners: s.owners.map((o) => ({ ...o, ssn: '', dob: '' })) };
      localStorage.setItem(DRAFT_KEY, JSON.stringify({ s: safe, step }));
    } catch { /* ignore */ }
  }, [s, step, staffMode, done]);

  const bond = bondBySlug(s.bond);
  const set = <K extends keyof State>(k: K, v: State[K]) => setS((p) => ({ ...p, [k]: v }));
  const setBiz = (k: keyof State['business'], v: string) => setS((p) => ({ ...p, business: { ...p.business, [k]: v } }));
  const setDet = (k: keyof State['details'], v: string) => setS((p) => ({ ...p, details: { ...p.details, [k]: v } }));
  const setOwner = (i: number, k: keyof Owner, v: string) => setS((p) => ({ ...p, owners: p.owners.map((o, j) => (j === i ? { ...o, [k]: v } : o)) }));
  const popular = useMemo(() => bonds.filter((b) => b.popular), []);

  function validate(): string {
    if (step === 0 && !s.bond) return 'Please choose a bond, or pick "Not sure".';
    if (step === 0 && (s.bond === 'not-sure' || s.bond === 'other') && !s.bondOther.trim()) return 'Tell us briefly what the bond is for, or who asked you for it.';
    if (step === 1) {
      const b = s.business;
      if (!b.legalName.trim()) return 'Please enter the legal business name.';
      if (!b.address.trim() || !b.city.trim() || b.zip.trim().length < 5) return 'Please complete the business address.';
    }
    if (step === 2) {
      if (s.owners.some((o) => !o.name.trim())) return 'Each owner needs a name.';
      if (s.owners.some((o) => o.ssn && o.ssn.replace(/\D/g, '').length !== 9)) return 'Social Security numbers need 9 digits.';
    }
    if (step === 4) {
      const c = s.contact;
      if (!c.name.trim()) return 'Please enter your name.';
      if (!/^\S+@\S+\.\S+$/.test(c.email)) return 'Please enter a valid email.';
      if (c.phone.replace(/\D/g, '').length < 10) return 'Please enter a 10-digit phone number.';
      if (!s.consents.accurate || !s.consents.terms) return 'Please check the boxes to confirm and accept the terms.';
    }
    return '';
  }

  async function next() {
    const v = validate();
    if (v) { setError(v); return; }
    setError('');
    if (step < STEPS.length - 1) { setStep(step + 1); window.scrollTo({ top: 0, behavior: 'smooth' }); return; }
    setBusy(true);
    try {
      const res = await submitApplication({ ...(s as unknown as ApplyInput), agency });
      if (res.ok) {
        setDone(res.ref);
        try { localStorage.removeItem(DRAFT_KEY); } catch { /* ignore */ }
        window.scrollTo({ top: 0 });
      } else setError(res.error);
    } catch {
      setError('Something went wrong sending your application. Please try again, or call us.');
    } finally {
      setBusy(false);
    }
  }

  if (done) {
    return (
      <div className="card" style={{ maxWidth: 640 }}>
        <div className="step-num">✓</div>
        <h2>{staffMode ? 'Application submitted' : 'Application received'}</h2>
        <p>Reference <strong>{done}</strong>. {staffMode ? 'It is now in the pipeline.' : `A licensed agent is reviewing it now. We will text and email ${s.contact.email} with your quote, usually within 20–30 minutes during business hours.`}</p>
        {!staffMode && <p>Track your application, see when your bond is filed, and download documents any time in your <Link href="/account">client account</Link>. You log in with a code sent to your phone or email.</p>}
        {staffMode && <p><Link href="/portal">Back to pipeline</Link></p>}
      </div>
    );
  }

  return (
    <div className="wizard">
      <div className="card">
        <ol className="steps" aria-label="Application steps">
          {STEPS.map((label, i) => (
            <li key={label} aria-current={i === step ? 'step' : undefined} className={i < step ? 'done' : ''}>{i + 1}. {label}</li>
          ))}
        </ol>

        {step === 0 && (
          <div className="form">
            <h2 style={{ fontSize: '1.4rem' }}>Which bond do you need?</h2>
            <div className="bond-pick" role="radiogroup">
              {(showAll ? bonds : popular).map((b) => (
                <label key={b.slug}>
                  <input type="radio" name="bond" value={b.slug} checked={s.bond === b.slug} onChange={() => set('bond', b.slug)} />
                  <strong>{b.short}</strong><small>{b.amount} · {b.obligee}</small>
                </label>
              ))}
              <label>
                <input type="radio" name="bond" value="not-sure" checked={s.bond === 'not-sure'} onChange={() => set('bond', 'not-sure')} />
                <strong>Not sure</strong><small>Tell us what you were asked for</small>
              </label>
            </div>
            {!showAll && <button type="button" className="link-btn" onClick={() => setShowAll(true)}>Show all 26 bond types</button>}
            {showAll && (
              <p className="small muted">Categories: {categories.map((c) => c.name).join(' · ')}</p>
            )}
            {(s.bond === 'not-sure' || s.bond === 'other') && (
              <div className="field"><label htmlFor="bondOther">What is the bond for, or who asked you for it?</label><textarea id="bondOther" rows={3} value={s.bondOther} onChange={(e) => set('bondOther', e.target.value)} placeholder="e.g. City of Seattle street use permit, or my GC asked for a performance bond" /></div>
            )}
          </div>
        )}

        {step === 1 && (
          <div className="form">
            <h2 style={{ fontSize: '1.4rem' }}>About the business</h2>
            {bond && <p className="muted small" style={{ margin: 0 }}>Applying for: <strong>{bond.name}</strong> ({bond.amount}) · <button type="button" className="link-btn" onClick={() => setStep(0)}>change</button></p>}
            <div className="field"><label htmlFor="legalName">Legal business name</label><input id="legalName" value={s.business.legalName} onChange={(e) => setBiz('legalName', e.target.value)} autoComplete="organization" /><span className="hint">Exactly as it appears, or will appear, on your license. For a notary bond, use your own full name.</span></div>
            <div className="field-row">
              <div className="field"><label htmlFor="dba">DBA / trade name <span className="muted">(optional)</span></label><input id="dba" value={s.business.dba} onChange={(e) => setBiz('dba', e.target.value)} /></div>
              <div className="field"><label htmlFor="entity">Business type</label>
                <select id="entity" value={s.business.entity} onChange={(e) => setBiz('entity', e.target.value)}>
                  <option value="">Choose one</option><option>Sole proprietor</option><option>LLC</option><option>Corporation</option><option>Partnership</option><option>Individual (notary, title)</option>
                </select>
              </div>
            </div>
            <div className="field"><label htmlFor="address">Business street address</label><input id="address" value={s.business.address} onChange={(e) => setBiz('address', e.target.value)} autoComplete="street-address" /></div>
            <div className="field-row-3">
              <div className="field"><label htmlFor="city">City</label><input id="city" value={s.business.city} onChange={(e) => setBiz('city', e.target.value)} autoComplete="address-level2" /></div>
              <div className="field"><label htmlFor="state">State</label><input id="state" value={s.business.state} onChange={(e) => setBiz('state', e.target.value)} autoComplete="address-level1" /></div>
              <div className="field"><label htmlFor="zip">ZIP</label><input id="zip" value={s.business.zip} onChange={(e) => setBiz('zip', e.target.value)} autoComplete="postal-code" inputMode="numeric" /></div>
            </div>
            <div className="field-row">
              <div className="field"><label htmlFor="ubi">WA UBI number <span className="muted">(if you have one)</span></label><input id="ubi" value={s.business.ubi} onChange={(e) => setBiz('ubi', e.target.value)} /></div>
              <div className="field"><label htmlFor="years">Years in business</label>
                <select id="years" value={s.business.years} onChange={(e) => setBiz('years', e.target.value)}><option value="">Choose one</option><option>New business</option><option>Less than 1</option><option>1–3</option><option>3–5</option><option>5+</option></select>
              </div>
            </div>
            <div className="field"><label htmlFor="license">License or registration number <span className="muted">(if renewing)</span></label><input id="license" value={s.business.license} onChange={(e) => setBiz('license', e.target.value)} /></div>
          </div>
        )}

        {step === 2 && (
          <div className="form">
            <h2 style={{ fontSize: '1.4rem' }}>Owners</h2>
            <p className="muted small" style={{ margin: 0 }}>List each owner with 10% or more. Surety carriers use this to underwrite the bond.{bond?.noCredit ? ' Notary bonds do not need a credit check, so SSN is optional.' : ''}</p>
            {s.owners.map((o, i) => (
              <fieldset key={i} className="owner-box" style={{ margin: 0 }}>
                <legend className="small" style={{ fontWeight: 700, padding: '0 4px' }}>Owner {i + 1}</legend>
                <div className="field-row">
                  <div className="field"><label htmlFor={`on${i}`}>Full name</label><input id={`on${i}`} value={o.name} onChange={(e) => setOwner(i, 'name', e.target.value)} /></div>
                  <div className="field-row">
                    <div className="field"><label htmlFor={`ot${i}`}>Title</label><input id={`ot${i}`} value={o.title} onChange={(e) => setOwner(i, 'title', e.target.value)} placeholder="Owner" /></div>
                    <div className="field"><label htmlFor={`op${i}`}>Ownership %</label><input id={`op${i}`} value={o.ownership} onChange={(e) => setOwner(i, 'ownership', e.target.value)} inputMode="numeric" /></div>
                  </div>
                </div>
                <div className="field"><label htmlFor={`oa${i}`}>Home address</label><input id={`oa${i}`} value={o.address} onChange={(e) => setOwner(i, 'address', e.target.value)} /></div>
                <div className="field-row">
                  <div className="field"><label htmlFor={`od${i}`}>Date of birth</label><input id={`od${i}`} type="date" value={o.dob} onChange={(e) => setOwner(i, 'dob', e.target.value)} /></div>
                  <div className="field"><label htmlFor={`os${i}`}>Social Security number</label><input id={`os${i}`} value={o.ssn} onChange={(e) => setOwner(i, 'ssn', e.target.value)} inputMode="numeric" autoComplete="off" placeholder="###-##-####" /><span className="hint">Encrypted, and used only for a soft credit check that does not affect your score.</span></div>
                </div>
                {s.owners.length > 1 && <button type="button" className="link-btn small" onClick={() => set('owners', s.owners.filter((_, j) => j !== i))}>Remove owner</button>}
              </fieldset>
            ))}
            {s.owners.length < 6 && <button type="button" className="btn btn-outline btn-sm" onClick={() => set('owners', [...s.owners, { ...emptyOwner }])}>+ Add another owner</button>}
          </div>
        )}

        {step === 3 && (
          <div className="form">
            <h2 style={{ fontSize: '1.4rem' }}>Bond details</h2>
            <div className="field-row">
              <div className="field"><label htmlFor="renewal">Is this new or a renewal?</label>
                <select id="renewal" value={s.details.renewal} onChange={(e) => setDet('renewal', e.target.value)}><option value="new">New bond</option><option value="renewal">Renewal / replacing a bond</option></select>
              </div>
              <div className="field"><label htmlFor="neededBy">When do you need it?</label><input id="neededBy" type="date" value={s.details.neededBy} onChange={(e) => setDet('neededBy', e.target.value)} /></div>
            </div>
            {(!bond || !/^\$[\d,]+$/.test(bond.amount)) && !bond?.contract && (
              <div className="field"><label htmlFor="amount">Bond amount required</label><input id="amount" value={s.details.amount} onChange={(e) => setDet('amount', e.target.value)} placeholder="e.g. $25,000" /></div>
            )}
            {bond?.contract && (
              <>
                <div className="field-row">
                  <div className="field"><label htmlFor="contractAmount">Contract or bid amount</label><input id="contractAmount" value={s.details.contractAmount} onChange={(e) => setDet('contractAmount', e.target.value)} placeholder="$" /></div>
                  <div className="field"><label htmlFor="obligeeName">Project owner / obligee</label><input id="obligeeName" value={s.details.obligeeName} onChange={(e) => setDet('obligeeName', e.target.value)} /></div>
                </div>
                <div className="field"><label htmlFor="projectName">Project name and location</label><input id="projectName" value={s.details.projectName} onChange={(e) => setDet('projectName', e.target.value)} /></div>
              </>
            )}
            {(s.bond === 'right-of-way-bond' || s.bond === 'utility-deposit-bond' || s.bond === 'plumbing-contractor-bond') && (
              <div className="field"><label htmlFor="obligeeName2">Which city, county or utility?</label><input id="obligeeName2" value={s.details.obligeeName} onChange={(e) => setDet('obligeeName', e.target.value)} /></div>
            )}
            <div className="field"><label htmlFor="notes">Anything else we should know? <span className="muted">(optional)</span></label><textarea id="notes" rows={3} value={s.details.notes} onChange={(e) => setDet('notes', e.target.value)} placeholder="Specialty trade, deadlines, prior claims, current bond expiring…" /></div>
          </div>
        )}

        {step === 4 && (
          <div className="form">
            <h2 style={{ fontSize: '1.4rem' }}>{staffMode ? 'Client contact' : 'Where should we send your quote?'}</h2>
            <div className="field"><label htmlFor="cname">{staffMode ? 'Client contact name' : 'Your name'}</label><input id="cname" value={s.contact.name} onChange={(e) => set('contact', { ...s.contact, name: e.target.value })} autoComplete="name" /></div>
            <div className="field-row">
              <div className="field"><label htmlFor="cemail">Email</label><input id="cemail" type="email" value={s.contact.email} onChange={(e) => set('contact', { ...s.contact, email: e.target.value })} autoComplete="email" /></div>
              <div className="field"><label htmlFor="cphone">Mobile phone</label><input id="cphone" type="tel" value={s.contact.phone} onChange={(e) => set('contact', { ...s.contact, phone: e.target.value })} autoComplete="tel" /></div>
            </div>
            <label className="check"><input type="checkbox" checked={s.contact.smsOk} onChange={(e) => set('contact', { ...s.contact, smsOk: e.target.checked })} /> <span>Text me about this application, my quote, and renewals. Message and data rates may apply. Reply STOP to opt out.</span></label>
            <hr style={{ border: 0, borderTop: '1px solid var(--line)', width: '100%' }} />
            <label className="check"><input type="checkbox" checked={s.consents.accurate} onChange={(e) => set('consents', { ...s.consents, accurate: e.target.checked })} /> <span>The information in this application is true and complete{staffMode ? ', as provided by the client' : ''}.</span></label>
            {!bond?.noCredit && (
              <label className="check"><input type="checkbox" checked={s.consents.credit} onChange={(e) => set('consents', { ...s.consents, credit: e.target.checked })} /> <span>I authorize Rapid Surety and its surety carriers to obtain credit reports on the owners listed, to underwrite this bond. This is a soft inquiry and does not affect credit scores.</span></label>
            )}
            <label className="check"><input type="checkbox" checked={s.consents.terms} onChange={(e) => set('consents', { ...s.consents, terms: e.target.checked })} /> <span>I agree to the <Link href="/terms" target="_blank">terms of use</Link> and <Link href="/privacy" target="_blank">privacy policy</Link>.</span></label>
          </div>
        )}

        {error && <p className="error" role="alert" style={{ marginTop: 16 }}>{error}</p>}
        <div className="wizard-actions" style={{ marginTop: 24 }}>
          {step > 0 ? <button type="button" className="btn btn-outline" onClick={() => { setError(''); setStep(step - 1); }}>Back</button> : <span />}
          <button type="button" className="btn btn-primary" onClick={next} disabled={busy}>{step === STEPS.length - 1 ? (busy ? 'Submitting…' : 'Submit application') : 'Continue'}</button>
        </div>
      </div>
      {!staffMode && (
        <aside className="card sticky-card">
          <h3>What happens next</h3>
          <ol className="small" style={{ paddingLeft: 18, marginBottom: 12 }}>
            <li>A licensed agent reviews your application.</li>
            <li>You get your quote by text and email, usually in 20–30 minutes during business hours.</li>
            <li>Pay and e-sign online. We issue and file your bond.</li>
          </ol>
          <p className="small muted" style={{ margin: 0 }}>Free quote, no obligation. Your progress saves on this device automatically.</p>
        </aside>
      )}
    </div>
  );
}

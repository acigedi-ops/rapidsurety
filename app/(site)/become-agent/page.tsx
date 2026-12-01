import type { Metadata } from 'next';
import { submitAgencyRequest } from '@/lib/actions/public';
import SimpleForm from '@/components/SimpleForm';

export const metadata: Metadata = {
  title: 'Become a Partner Agency — Sell Surety Bonds with Rapid Surety',
  description: 'Insurance agencies: offer Washington surety bonds to your clients without carrier appointments. Your own application link, a portal to track every bond, and commission on each one.',
  alternates: { canonical: '/become-agent' },
};

export default function BecomeAgent() {
  return (
    <>
      <div className="page-head">
        <div className="wrap">
          <h1>Partner with Rapid Surety</h1>
          <p>Offer surety bonds to your clients without the carrier appointments or the paperwork. You send the client, we quote, issue and file the bond, and you earn commission on every one.</p>
        </div>
      </div>
      <section className="section" style={{ paddingTop: 40 }}>
        <div className="wrap two-col">
          <div className="card">
            <h2 style={{ fontSize: '1.4rem' }}>Apply to become a partner</h2>
            <SimpleForm action={submitAgencyRequest} submitLabel="Submit application" success="Thanks! We review partner applications within one business day and will email you your portal login once you are approved.">
              <div className="field"><label htmlFor="agency">Agency name</label><input id="agency" name="agency" required autoComplete="organization" /></div>
              <div className="field-row">
                <div className="field"><label htmlFor="name">Your name</label><input id="name" name="name" required autoComplete="name" /></div>
                <div className="field"><label htmlFor="phone">Phone</label><input id="phone" name="phone" type="tel" required autoComplete="tel" /></div>
              </div>
              <div className="field"><label htmlFor="email">Email</label><input id="email" name="email" type="email" required autoComplete="email" /></div>
              <div className="field-row">
                <div className="field"><label htmlFor="state">State</label><input id="state" name="state" defaultValue="WA" /></div>
                <div className="field"><label htmlFor="license">Agency license #</label><input id="license" name="license" /></div>
              </div>
              <div className="field"><label htmlFor="volume">Bonds you expect to place per month</label>
                <select id="volume" name="volume" defaultValue=""><option value="" disabled>Choose one</option><option>1–5</option><option>6–20</option><option>21–50</option><option>50+</option></select>
              </div>
              <div className="field"><label htmlFor="notes">Anything else?</label><textarea id="notes" name="notes" rows={3} /></div>
            </SimpleForm>
          </div>
          <aside className="card">
            <h3>What partners get</h3>
            <ul className="small" style={{ paddingLeft: 18 }}>
              <li>Your own application link. Every client who applies through it is credited to you.</li>
              <li>A partner portal showing each client&apos;s status, from submitted to filed.</li>
              <li>Submit applications on a client&apos;s behalf in minutes.</li>
              <li>Commission statements for every bond you place.</li>
              <li>Licensed agents and A-rated carriers behind every quote.</li>
            </ul>
          </aside>
        </div>
      </section>
    </>
  );
}

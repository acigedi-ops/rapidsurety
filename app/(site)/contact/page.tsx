import type { Metadata } from 'next';
import { site } from '@/lib/site';
import { submitContact } from '@/lib/actions/public';
import SimpleForm from '@/components/SimpleForm';

export const metadata: Metadata = {
  title: 'Contact a Licensed Bond Agent',
  description: `Call or text ${site.phone}, email ${site.email}, or send us a message. Licensed Washington surety bond agency in ${site.city}, ${site.region}.`,
  alternates: { canonical: '/contact' },
};

export default function Contact() {
  return (
    <>
      <div className="page-head">
        <div className="wrap">
          <h1>Talk to a licensed agent</h1>
          <p>Questions about a bond, a claim, or a renewal? Reach us however is easiest. We answer during business hours, usually within the hour.</p>
        </div>
      </div>
      <section className="section" style={{ paddingTop: 40 }}>
        <div className="wrap two-col">
          <div className="card">
            <h2 style={{ fontSize: '1.4rem' }}>Send a message</h2>
            <SimpleForm action={submitContact} submitLabel="Send message" success="Thanks, your message is in. An agent will get back to you during business hours.">
              <div className="field-row">
                <div className="field"><label htmlFor="name">Name</label><input id="name" name="name" required autoComplete="name" /></div>
                <div className="field"><label htmlFor="phone">Phone <span className="muted">(optional)</span></label><input id="phone" name="phone" type="tel" autoComplete="tel" /></div>
              </div>
              <div className="field"><label htmlFor="email">Email</label><input id="email" name="email" type="email" required autoComplete="email" /></div>
              <div className="field"><label htmlFor="message">How can we help?</label><textarea id="message" name="message" rows={5} required /></div>
            </SimpleForm>
          </div>
          <aside className="card">
            <h3>Call or text</h3>
            <p><a href={site.phoneHref} style={{ fontSize: '1.2rem', fontWeight: 700 }}>{site.phone}</a></p>
            <h3>Email</h3>
            <p><a href={`mailto:${site.email}`}>{site.email}</a></p>
            <h3>Office</h3>
            <p>{site.streetAddress && <>{site.streetAddress}<br /></>}{site.city}, {site.region} {site.postalCode}</p>
            <h3>Hours</h3>
            <p style={{ marginBottom: 0 }}>{site.hours}<br /><span className="muted small">Applications can be submitted any time.</span></p>
          </aside>
        </div>
      </section>
    </>
  );
}

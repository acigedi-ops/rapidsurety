import type { Metadata } from 'next';
import { site } from '@/lib/site';

export const metadata: Metadata = { title: 'Terms of Use', description: 'Terms for using the Rapid Surety website and online bond application.', alternates: { canonical: '/terms' } };

export default function Terms() {
  return (
    <>
      <div className="page-head"><div className="wrap"><h1>Terms of use</h1><p>Last updated December 1, 2026</p></div></div>
      <section className="section" style={{ paddingTop: 40 }}>
        <div className="wrap prose">
          <h2>Quotes and approval</h2>
          <p>Quotes are estimates based on the information you provide and are not a commitment to issue a bond. Every bond is subject to underwriting approval by the issuing surety company, which sets final pricing and terms. Price ranges shown on this site are typical examples, not offers.</p>
          <h2>Your information</h2>
          <p>You agree that the information you provide in an application is true and complete. Inaccurate information can delay your bond or cause it to be declined or cancelled.</p>
          <h2>Payments and refunds</h2>
          <p>Premiums are set by the surety carrier. Cancellation and refund terms depend on the carrier and the bond, and are shown on your quote.</p>
          <h2>Indemnity</h2>
          <p>Most bonds require you to sign an indemnity agreement with the surety. Under that agreement you must reimburse the surety for valid claims it pays on your behalf.</p>
          <h2>Website use</h2>
          <p>Information on this site is general and is not legal advice. Requirements can change; confirm your bond requirements with the agency that requires it.</p>
          <h2>Contact</h2>
          <p>{site.legalName} dba Rapid Surety · {site.email} · {site.phone}</p>
        </div>
      </section>
    </>
  );
}

import Link from 'next/link';
import type { Metadata } from 'next';
import Faq from '@/components/Faq';
import CtaBand from '@/components/CtaBand';

export const metadata: Metadata = {
  title: 'How to Get a Surety Bond in Washington State (2026 Guide)',
  description: 'Step-by-step: which Washington bond you need, what it costs, and how to get bonded online. Covers L&I contractor, DOL dealer, and notary bonds.',
  alternates: { canonical: '/learn/how-to-get-a-surety-bond-in-washington-state' },
};

const faqs: [string, string][] = [
  ['How fast can I get a surety bond in Washington?', 'Most applications are quoted in 20–30 minutes during business hours, and the bond is usually issued the same day once you pay and e-sign.'],
  ['What does a Washington surety bond cost?', 'You pay a premium, not the bond amount. A $30,000 contractor bond typically runs $250–$600 per year. A $10,000 notary bond is about $50 for the 4-year term.'],
  ['Can I get bonded with bad credit in Washington?', 'Yes, very often. We quote multiple carriers, including programs built for challenged credit. Premiums are higher, but approval is usually possible.'],
  ['How long does a Washington surety bond last?', 'Contractor and dealer bonds are continuous but billed yearly. Notary bonds run for the 4-year commission term.'],
  ['What happens if my bond lapses?', 'The agency suspends your license. L&I suspends a contractor registration; DOL suspends a dealer license. We send renewal reminders so it does not happen.'],
];

export default function Guide() {
  const article = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: 'How to Get a Surety Bond in Washington State',
    author: { '@type': 'Organization', name: 'Rapid Surety' },
    publisher: { '@type': 'Organization', name: 'Rapid Surety' },
    dateModified: '2026-12-01',
  };
  return (
    <>
      <div className="page-head">
        <div className="wrap">
          <div className="crumbs"><Link href="/">Home</Link> / <Link href="/learn">Learn</Link> / Washington guide</div>
          <h1>How to get a surety bond in Washington State</h1>
          <p>Who needs one, what it costs, and how to get bonded online in about 5 minutes. Written by a licensed Washington bond agency.</p>
        </div>
      </div>
      <section className="section" style={{ paddingTop: 40 }}>
        <div className="wrap prose">
          <h2>1. Confirm which bond you need</h2>
          <p>Washington requires different bonds for different licenses. General contractors need a <Link href="/wa/contractor-license-bond">$30,000 L&amp;I bond</Link> and specialty contractors need <Link href="/wa/specialty-contractor-bond">$15,000</Link> (both raised in July 2024). Vehicle dealers need a <Link href="/wa/vehicle-dealer-bond">$30,000 DOL bond</Link>. Notaries need a <Link href="/wa/notary-bond">$10,000 bond</Link> covering their 4-year commission. Not sure? <Link href="/find-bond">Use the bond finder</Link> or just start the application and we will match you.</p>
          <h2>2. Gather a few basics</h2>
          <p>Your legal business name as it appears (or will appear) on your license, owner names, home addresses and dates of birth, your business address, and the bond amount the agency requires. No upfront documents are needed for most license bonds.</p>
          <h2>3. Apply online</h2>
          <p>The application takes about 5 minutes. There is no charge to get quoted and no obligation to buy.</p>
          <h2>4. Review your quote and pay</h2>
          <p>You get your quote by text and email, usually within 20–30 minutes during business hours. Accept it and pay online. You pay the premium, not the bond amount.</p>
          <h2>5. E-sign and receive your bond</h2>
          <p>You e-sign the indemnity agreement, we issue the bond and file it with the agency that requires it (L&amp;I or DOL) where the agency allows. Your client account shows when and how it was filed, and keeps a copy of every document.</p>
          <h2>What affects the cost</h2>
          <ul>
            <li><strong>Bond amount</strong> set by the state. Premium is a percentage of it.</li>
            <li><strong>Personal credit</strong>, the biggest factor for most license bonds.</li>
            <li><strong>Bond type.</strong> Notary bonds are flat-priced; commercial and contract bonds are underwritten.</li>
            <li><strong>Experience and financials</strong> for larger bonds.</li>
          </ul>
          <h2>Frequently asked questions</h2>
          <Faq items={faqs} />
        </div>
      </section>
      <CtaBand title="Ready to get bonded in Washington?" />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(article) }} />
    </>
  );
}

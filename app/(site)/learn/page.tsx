import Link from 'next/link';
import type { Metadata } from 'next';
import Faq from '@/components/Faq';
import CtaBand from '@/components/CtaBand';

export const metadata: Metadata = {
  title: 'Surety Bonds Explained Simply — Cost, Claims & Renewals',
  description: 'What a surety bond is, what it really costs, how claims work, and what happens if your bond lapses. A plain-English guide from a licensed Washington bond agency.',
  alternates: { canonical: '/learn' },
};

const faqs: [string, string][] = [
  ['How much does a surety bond cost?', 'You pay a premium, a percentage of the bond amount, not the full amount. A $30,000 Washington contractor bond typically costs $250–$600 per year depending on credit and business history.'],
  ['Does credit affect the price?', 'Yes. Sureties use personal credit as the main pricing factor. Strong credit (700+) usually gets standard rates; lower credit is quoted through specialty programs at higher rates but is very often still approvable.'],
  ['How does renewal work?', 'Most license bonds renew yearly. We send a renewal invoice well before the expiration date; once it is paid, the renewal is filed with the agency and appears in your account.'],
  ['What happens if my bond lapses?', 'The agency that required it (usually L&I or DOL) is notified and can suspend your license until a new bond is filed. Renew on time; we send reminders.'],
  ['Bond vs. insurance — what is the difference?', 'Insurance protects you. A surety bond protects the public or the agency from you. If a valid claim is paid on your bond, you reimburse the surety.'],
  ['Can I cancel a bond mid-term?', 'Usually, with written notice. Refunds depend on the carrier and often have a minimum earned premium. The agency is notified, and your license status may change.'],
  ['Who is protected by the bond?', 'The agency or party that required the bond and, for most license bonds, consumers harmed by a violation of the license law. Not you or your employees.'],
];

export default function Learn() {
  return (
    <>
      <div className="page-head">
        <div className="wrap">
          <h1>Surety bonds, explained simply</h1>
          <p>Three-party guarantees in plain English: what a bond is, what it costs, and what happens if something goes wrong.</p>
        </div>
      </div>
      <section className="section" style={{ paddingTop: 40 }}>
        <div className="wrap prose">
          <h2>What is a surety bond?</h2>
          <p>A surety bond is a three-party guarantee. <strong>You (the principal)</strong> buy it because a government agency or project owner <strong>(the obligee)</strong> requires it. A licensed <strong>surety company</strong> backs your promise to follow the rules.</p>
          <p>If you break those rules and cause a valid loss, the surety pays the claim to whoever was harmed, and then you reimburse the surety. That is why a bond is a credit product, not insurance. For most small-business license bonds, you pay a small premium and never see a claim.</p>

          <h2>What you actually pay</h2>
          <p>The bond amount is the most a claimant could recover, not what you pay. Your premium is a percentage of that amount, priced mainly from personal credit and business experience.</p>
          <ul>
            <li><strong>Good credit (700+):</strong> typically about 0.75%–2% of the bond amount per year.</li>
            <li><strong>Challenged credit:</strong> usually still approvable, often in the 2%–5% range through specialty programs.</li>
            <li><strong>Example:</strong> a $30,000 Washington contractor bond typically costs $250–$600 per year with good credit.</li>
          </ul>
          <p><Link href="/get-quote">Get your actual number in 20–30 minutes →</Link></p>

          <h2>How claims work</h2>
          <ol>
            <li><strong>Someone files a claim.</strong> A customer, subcontractor, or agency says you violated the law or contract the bond covers.</li>
            <li><strong>The surety investigates</strong> and asks both sides for documents.</li>
            <li><strong>Valid claims are paid,</strong> up to the bond amount and never more.</li>
            <li><strong>You reimburse the surety,</strong> because a bond is a guarantee, not insurance.</li>
          </ol>

          <h2>Frequently asked questions</h2>
          <Faq items={faqs} />

          <h2>Guides</h2>
          <ul>
            <li><Link href="/learn/how-to-get-a-surety-bond-in-washington-state">How to get a surety bond in Washington State</Link></li>
            <li><Link href="/wa/contractor-license-bond">Washington contractor license bond ($30,000)</Link></li>
            <li><Link href="/wa/vehicle-dealer-bond">Washington vehicle dealer bond ($30,000)</Link></li>
            <li><Link href="/wa/notary-bond">Washington notary bond ($10,000)</Link></li>
          </ul>
        </div>
      </section>
      <CtaBand />
    </>
  );
}

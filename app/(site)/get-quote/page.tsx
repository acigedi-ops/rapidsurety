import type { Metadata } from 'next';
import ApplyWizard from '@/components/ApplyWizard';
import { bondBySlug } from '@/lib/bonds';

export const metadata: Metadata = {
  title: 'Get a Surety Bond Quote — Apply Online in 5 Minutes',
  description: 'Apply for your Washington surety bond online in about 5 minutes. A licensed agent sends your quote by text and email in 20–30 minutes during business hours.',
  alternates: { canonical: '/get-quote' },
};

export default async function GetQuote({ searchParams }: { searchParams: Promise<{ bond?: string; agency?: string }> }) {
  const sp = await searchParams;
  const bond = sp.bond && (bondBySlug(sp.bond) || sp.bond === 'not-sure') ? sp.bond : '';
  const agency = (sp.agency || '').replace(/[^a-z0-9-]/gi, '').slice(0, 80);
  return (
    <>
      <div className="page-head" style={{ padding: '36px 0 28px' }}>
        <div className="wrap">
          <h1 style={{ fontSize: 'clamp(1.8rem, 3.5vw, 2.4rem)' }}>Apply for your bond</h1>
          <p style={{ marginBottom: 0 }}>About 5 minutes. Free quote, no obligation.</p>
        </div>
      </div>
      <section className="section" style={{ paddingTop: 32 }}>
        <div className="wrap"><ApplyWizard initialBond={bond} agency={agency} /></div>
      </section>
    </>
  );
}

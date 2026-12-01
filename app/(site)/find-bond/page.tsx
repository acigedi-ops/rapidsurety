import type { Metadata } from 'next';
import { site } from '@/lib/site';
import BondFinder from '@/components/BondFinder';

export const metadata: Metadata = {
  title: 'Find Your Washington Surety Bond — All 26 Bond Types',
  description: 'Not sure which bond you need? Browse every Washington surety bond we write, from L&I contractor and DOL dealer bonds to notary, freight broker, and contract bonds.',
  alternates: { canonical: '/find-bond' },
};

export default function FindBond() {
  return (
    <>
      <div className="page-head">
        <div className="wrap">
          <h1>Find your bond</h1>
          <p>Not sure what you need? Most people aren&apos;t. Pick who asked you for a bond, or search below. Still stuck? Call or text {site.phone} and an agent will identify it in a couple of minutes.</p>
        </div>
      </div>
      <section className="section" style={{ paddingTop: 32 }}>
        <div className="wrap"><BondFinder /></div>
      </section>
    </>
  );
}

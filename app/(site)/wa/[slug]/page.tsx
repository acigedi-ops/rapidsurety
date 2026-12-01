import Link from 'next/link';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { bonds, bondBySlug, categories } from '@/lib/bonds';
import { site, promise } from '@/lib/site';
import Faq from '@/components/Faq';
import CtaBand from '@/components/CtaBand';

export const dynamicParams = false;
export function generateStaticParams() {
  return bonds.map((b) => ({ slug: b.slug }));
}

type Props = { params: Promise<{ slug: string }> };


export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const b = bondBySlug((await params).slug);
  if (!b) return {};
  const amount = /^\$/.test(b.amount) ? ` (${b.amount})` : '';
  return {
    title: `Washington ${b.short}${amount} — Quote in 20–30 Minutes`,
    description: `Get a Washington ${b.short.toLowerCase()} online. Required by ${b.obligee}. Apply in 5 minutes, quote by text in 20–30 minutes, pay and e-sign the same day.`,
    alternates: { canonical: `/wa/${b.slug}` },
  };
}

export default async function BondPage({ params }: Props) {
  const b = bondBySlug((await params).slug);
  if (!b) notFound();
  const cat = categories.find((c) => c.id === b.cat)!;
  const related = bonds.filter((x) => x.cat === b.cat && x.slug !== b.slug).slice(0, 4);
  const faqs: [string, string][] = [
    ['How fast can I get this bond?', `${promise.apply}. During business hours (${site.hours}) we typically send your quote by text and email within 20–30 minutes. Once you pay and e-sign, the bond is usually issued the same day.`],
    ...(b.faqs || []),
    ...(b.noCredit ? [] : [['Does my credit affect the price?', 'Yes. For most license bonds, personal credit is the main pricing factor. Strong credit gets the lowest rates, and challenged credit can usually still be approved at a higher premium.'] as [string, string]]),
  ];
  const productSchema = {
    '@context': 'https://schema.org',
    '@type': 'Service',
    serviceType: b.name,
    provider: { '@type': 'InsuranceAgency', name: site.name, legalName: site.legalName, url: site.url },
    areaServed: { '@type': 'State', name: 'Washington' },
  };
  const crumbsSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: site.url },
      { '@type': 'ListItem', position: 2, name: 'Find your bond', item: `${site.url}/find-bond` },
      { '@type': 'ListItem', position: 3, name: b.short, item: `${site.url}/wa/${b.slug}` },
    ],
  };
  return (
    <>
      <div className="page-head">
        <div className="wrap">
          <div className="crumbs"><Link href="/">Home</Link> / <Link href="/find-bond">Find your bond</Link> / {cat.name}</div>
          <h1>Washington {b.name}</h1>
          <p>{b.who}</p>
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginTop: 20 }}>
            <Link className="btn btn-primary btn-lg" href={`/get-quote?bond=${b.slug}`}>Get my quote</Link>
            <a className="btn btn-outline btn-lg" href={site.phoneHref}>Call {site.phone}</a>
          </div>
        </div>
      </div>
      <section className="section" style={{ paddingTop: 40 }}>
        <div className="wrap two-col">
          <div className="prose">
            <div className="facts">
              <div className="fact"><span>Bond amount</span><strong>{b.amount}</strong></div>
              <div className="fact"><span>Required by</span><strong>{b.obligee}</strong></div>
              <div className="fact"><span>Quote time</span><strong>20–30 min</strong></div>
            </div>
            <h2>What it costs</h2>
            <p>{b.cost || (b.contract
              ? 'Contract bonds are priced on your company’s financials, work history, and the size of the project. Premiums typically run a small percentage of the contract amount, and an agent will tell you exactly what the carrier needs to see.'
              : 'You pay a premium, usually a small percentage of the bond amount, not the full amount. Your exact rate depends mainly on personal credit and business experience.')}</p>
            <h2>How it works</h2>
            <ol>
              <li><strong>Apply online</strong> in about 5 minutes.</li>
              <li><strong>Get your quote</strong> by text and email, usually in 20–30 minutes during business hours.</li>
              <li><strong>Pay and e-sign online.</strong> We issue the bond{b.obligee.startsWith('Project') || b.obligee.startsWith('Your') ? '' : `, file it with ${b.obligee.replace(/\s*\(.*\)/, '')} where the agency allows,`} and you can download it from your account any time.</li>
            </ol>
            <h2>Frequently asked questions</h2>
            <Faq items={faqs} />
          </div>
          <aside className="card sticky-card">
            <h3>Get your {b.short.toLowerCase()}</h3>
            <p className="muted small">Free quote, no obligation. A licensed agent reviews every application.</p>
            <Link className="btn btn-primary" style={{ width: '100%' }} href={`/get-quote?bond=${b.slug}`}>Start my application</Link>
            <p className="small muted" style={{ marginTop: 12, marginBottom: 0 }}>Questions? Call <a href={site.phoneHref}>{site.phone}</a></p>
            {related.length > 0 && (
              <>
                <hr style={{ border: 0, borderTop: '1px solid var(--line)', margin: '18px 0' }} />
                <p className="small" style={{ fontWeight: 600, marginBottom: 8 }}>Related bonds</p>
                <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'grid', gap: 6 }} className="small">
                  {related.map((r) => <li key={r.slug}><Link href={`/wa/${r.slug}`}>{r.short}</Link></li>)}
                </ul>
              </>
            )}
          </aside>
        </div>
      </section>
      <CtaBand href={`/get-quote?bond=${b.slug}`} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(productSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(crumbsSchema) }} />
    </>
  );
}

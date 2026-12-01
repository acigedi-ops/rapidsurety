import Link from 'next/link';
import { site, promise } from '@/lib/site';
import { Logo, Phone } from '@/components/Icons';
import MobileMenu from '@/components/MobileMenu';

const nav: [string, string][] = [
  ['/find-bond', 'Find your bond'],
  ['/learn', 'Learn'],
  ['/contact', 'Contact'],
];

function orgSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'InsuranceAgency',
    name: site.name,
    legalName: site.legalName,
    url: site.url,
    telephone: '+1-800-700-9181',
    email: site.email,
    areaServed: { '@type': 'State', name: 'Washington' },
    address: {
      '@type': 'PostalAddress',
      ...(site.streetAddress ? { streetAddress: site.streetAddress } : {}),
      addressLocality: site.city,
      addressRegion: site.region,
      ...(site.postalCode ? { postalCode: site.postalCode } : {}),
      addressCountry: 'US',
    },
    openingHoursSpecification: [{ '@type': 'OpeningHoursSpecification', dayOfWeek: site.hoursSchema.days, opens: site.hoursSchema.opens, closes: site.hoursSchema.closes }],
  };
}

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  const year = new Date().getFullYear();
  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <header className="site-header">
        <div className="wrap header-row">
          <Link href="/" aria-label="Rapid Surety home" style={{ textDecoration: 'none' }}><Logo /></Link>
          <nav className="main-nav" aria-label="Main">
            {nav.map(([href, label]) => <Link key={href} href={href}>{label}</Link>)}
          </nav>
          <div className="header-actions">
            <Link className="btn btn-outline btn-sm header-login" href="/account">Client login</Link>
            <a className="header-phone" href={site.phoneHref}><Phone /><span>{site.phone}</span></a>
            <Link className="btn btn-primary btn-sm" href="/get-quote">Get a quote</Link>
            <MobileMenu links={nav} phone={site.phone} phoneHref={site.phoneHref} />
          </div>
        </div>
      </header>
      <main id="main">{children}</main>
      <footer className="site-footer">
        <div className="wrap footer-grid">
          <div className="footer-brand">
            <Logo light />
            <p>Washington surety bonds, quoted by a licensed agent. {promise.apply}. {promise.quote}.</p>
            <p>Rapid Surety is a trade name of {site.legalName}{site.licenseNumber ? `, WA agency license #${site.licenseNumber}` : ''}.</p>
          </div>
          <div>
            <h2 className="footer-h">Popular bonds</h2>
            <ul>
              <li><Link href="/wa/contractor-license-bond">WA Contractor License Bond</Link></li>
              <li><Link href="/wa/specialty-contractor-bond">WA Specialty Contractor Bond</Link></li>
              <li><Link href="/wa/vehicle-dealer-bond">WA Vehicle Dealer Bond</Link></li>
              <li><Link href="/wa/notary-bond">WA Notary Bond</Link></li>
              <li><Link href="/wa/freight-broker-bond">Freight Broker Bond (BMC-84)</Link></li>
              <li><Link href="/find-bond">All bonds →</Link></li>
            </ul>
          </div>
          <div>
            <h2 className="footer-h">Company</h2>
            <ul>
              <li><Link href="/learn">Learn about bonds</Link></li>
              <li><Link href="/contact">Contact</Link></li>
              <li><Link href="/become-agent">Become a partner agency</Link></li>
              <li><Link href="/account">Client login</Link></li>
              <li><Link href="/portal/login">Agency login</Link></li>
              <li><Link href="/privacy">Privacy policy</Link></li>
              <li><Link href="/terms">Terms of use</Link></li>
            </ul>
          </div>
          <div>
            <h2 className="footer-h">Talk to an agent</h2>
            <ul>
              <li><a href={site.phoneHref}>{site.phone}</a></li>
              <li><a href={`mailto:${site.email}`}>{site.email}</a></li>
              <li>{site.streetAddress && <>{site.streetAddress}<br /></>}{site.city}, {site.region} {site.postalCode}</li>
              <li>{site.hours}</li>
            </ul>
          </div>
        </div>
        <div className="wrap footer-bottom">
          <span>© {year} {site.legalName}, doing business as Rapid Surety. All rights reserved.</span>
          <span>All bonds are subject to underwriting approval by the issuing surety.</span>
        </div>
      </footer>
      <div className="mobile-cta">
        <Link className="btn btn-primary" href="/get-quote">Get a free quote</Link>
        <a className="btn btn-outline" href={site.phoneHref} aria-label={`Call ${site.phone}`}><Phone /></a>
      </div>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(orgSchema()) }} />
    </>
  );
}

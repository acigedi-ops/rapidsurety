import { site } from '@/lib/site';

// Scrolling strip of carrier logos. The list is rendered twice so the loop is seamless;
// the second copy is hidden from screen readers.
export default function PartnerStrip() {
  if (!site.partners.length) return null;
  const row = (hidden: boolean) => (
    <ul className="partners-row" aria-hidden={hidden || undefined}>
      {site.partners.map((p) => (
        <li key={p.name}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={p.src} alt={hidden ? '' : p.name} width={p.w} height={p.h} loading="lazy" />
        </li>
      ))}
    </ul>
  );
  return (
    <section className="section partners" aria-labelledby="partners-h">
      <div className="wrap">
        <div className="section-head">
          <h2 id="partners-h">Trusted bond partners</h2>
          <p className="muted">We place your bond with A-rated national surety carriers to find your best rate.</p>
        </div>
      </div>
      <div className="partners-track">
        <div className="partners-marquee">{row(false)}{row(true)}</div>
      </div>
    </section>
  );
}

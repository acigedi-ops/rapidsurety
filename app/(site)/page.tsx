import Link from 'next/link';
import type { Metadata } from 'next';
import { bonds } from '@/lib/bonds';
import { site, promise } from '@/lib/site';
import { Arrow, Check, Phone } from '@/components/Icons';
import Faq from '@/components/Faq';
import PartnerStrip from '@/components/PartnerStrip';

export const metadata: Metadata = {
  title: { absolute: 'Washington Surety Bonds Online — Quotes in 20–30 Minutes | Rapid Surety' },
  description: 'Get a Washington contractor, dealer, notary or license bond online. Apply in 5 minutes, get your quote by text in 20–30 minutes, pay and e-sign the same day.',
  alternates: { canonical: '/' },
};

const homeFaqs: [string, string][] = [
  ['How much does a surety bond cost?', 'You pay a yearly premium, not the bond amount. A $30,000 Washington contractor bond typically costs $250–$600 per year with good credit. A $10,000 notary bond is about $50 for the full 4-year term.'],
  ['Can I get bonded with bad credit?', 'Usually, yes. We quote several carriers, including programs built for challenged credit. Expect a higher premium rather than an automatic decline.'],
  ['How fast can I get my bond?', 'Most applications are quoted in 20–30 minutes during business hours. Once you pay and e-sign, the bond is usually issued and filed the same day.'],
  ['Will you file the bond with L&I or DOL for me?', 'Yes. We file with the agency that requires it whenever the agency allows it, and your client portal shows exactly when and how it was filed.'],
];

export default function Home() {
  const popular = bonds.filter((b) => b.popular);
  return (
    <>
      <section className="hero">
        <div className="wrap hero-grid">
          <div>
            <h1>Washington surety bonds in <em>minutes</em>, not days.</h1>
            <p className="hero-sub">{promise.apply}. A licensed agent texts you a quote in 20–30 minutes during business hours. Pay, e-sign, and get your bond the same day.</p>
            <form className="hero-form" action="/get-quote" method="get">
              <label htmlFor="hero-bond" className="sr-only">Which bond do you need?</label>
              <select id="hero-bond" name="bond" defaultValue="">
                <option value="" disabled>Which bond do you need?</option>
                {bonds.map((b) => <option key={b.slug} value={b.slug}>{b.name}</option>)}
                <option value="not-sure">Not sure, help me find it</option>
              </select>
              <button className="btn btn-primary" type="submit">Start my quote <Arrow /></button>
            </form>
            <div className="hero-trust">
              <span><Check /> Free quote, no obligation</span>
              <span><Check /> Licensed Washington agency</span>
              <span><Check /> Challenged credit welcome</span>
            </div>
          </div>
          <div className="chat" aria-label="Example of how a quote arrives by text">
            <div className="chat-head">{/* eslint-disable-next-line @next/next/no-img-element */}<img className="chat-avatar" src="/favicon.webp" alt="" width={32} height={32} /> Rapid Surety</div>
            <div className="bubble">Got your $30,000 contractor bond application. Shopping it with our carriers now.<time>1:12 PM</time></div>
            <div className="bubble">Your quote is ready: <strong>$342/yr</strong>. Review, pay and e-sign here: rapidsurety.com/account<time>1:37 PM</time></div>
            <div className="bubble me">Paid and signed ✓</div>
            <div className="bubble">Your bond is issued and filed with L&amp;I. PDF is in your account.<time>2:05 PM</time></div>
            <div className="chat-foot">Applied 1:12 PM · Quoted 1:37 PM · Filed 2:05 PM</div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <div className="section-head">
            <span className="eyebrow">How it works</span>
            <h2>Three steps, one afternoon</h2>
          </div>
          <div className="grid-3">
            <div className="card"><div className="step-num">1</div><h3>Apply online</h3><p className="muted">Answer a few questions about your business and the bond you need. It takes about 5 minutes on your phone.</p></div>
            <div className="card"><div className="step-num">2</div><h3>Get your quote by text</h3><p className="muted">A licensed agent shops your bond with A-rated carriers and texts you the best price, usually within 20–30 minutes.</p></div>
            <div className="card"><div className="step-num">3</div><h3>Pay, sign, done</h3><p className="muted">Pay and e-sign online. We issue your bond, file it with L&amp;I or DOL, and you can track every step in your account.</p></div>
          </div>
        </div>
      </section>

      <section className="section section-soft">
        <div className="wrap">
          <div className="section-head">
            <span className="eyebrow">Typical costs</span>
            <h2>What Washington bonds usually cost</h2>
            <p className="muted">You pay a yearly premium, a small percentage of the bond amount. Your exact price depends mostly on personal credit.</p>
          </div>
          <table className="price-table">
            <thead><tr><th>Bond</th><th>Required amount</th><th>Typical premium</th></tr></thead>
            <tbody>
              <tr><td><Link href="/wa/contractor-license-bond">General contractor (L&amp;I)</Link></td><td>$30,000</td><td>$250–$600 / yr</td></tr>
              <tr><td><Link href="/wa/specialty-contractor-bond">Specialty contractor (L&amp;I)</Link></td><td>$15,000</td><td>Less than general</td></tr>
              <tr><td><Link href="/wa/vehicle-dealer-bond">Vehicle dealer (DOL)</Link></td><td>$30,000</td><td>A few hundred / yr</td></tr>
              <tr><td><Link href="/wa/notary-bond">Notary public (DOL)</Link></td><td>$10,000</td><td>About $50 for 4 years</td></tr>
            </tbody>
          </table>
          <p className="small muted" style={{ marginTop: 12 }}>Ranges are typical for applicants with good credit and are not a quote. Final pricing is set by the surety carrier.</p>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <div className="section-head">
            <span className="eyebrow">Popular bonds</span>
            <h2>The bonds Washington businesses ask for most</h2>
          </div>
          <div className="bond-list">
            {popular.map((b) => (
              <Link key={b.slug} className="bond-row" href={`/wa/${b.slug}`}>
                <div><strong>{b.short}</strong><span>{b.obligee}</span></div>
                <span className="bond-amt">{b.amount}</span>
              </Link>
            ))}
          </div>
          <p style={{ marginTop: 20 }}><Link href="/find-bond">See all 26 bond types →</Link></p>
        </div>
      </section>

      <section className="section section-soft">
        <div className="wrap">
          <div className="section-head">
            <span className="eyebrow">Why Rapid Surety</span>
            <h2>A real agent, with the speed of an online form</h2>
          </div>
          <div className="grid-4">
            <div className="card"><h3>Licensed agents</h3><p className="muted">Every application is reviewed by a licensed Washington agent, not a bot. Questions? Call or text us.</p></div>
            <div className="card"><h3>Several carriers, one form</h3><p className="muted">We shop your bond with multiple A-rated surety carriers and send you the best rate we find.</p></div>
            <div className="card"><h3>Track everything</h3><p className="muted">Your client account shows each step, when your bond was filed with the state, and every document, any time.</p></div>
            <div className="card"><h3>Renewals handled</h3><p className="muted">We remind you well before your bond expires, so your license is never suspended for a lapse.</p></div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap narrow">
          <div className="section-head"><span className="eyebrow">Questions</span><h2>Common questions</h2></div>
          <Faq items={homeFaqs} />
          <p style={{ marginTop: 20 }}>New to bonds? <Link href="/learn">Read our plain-English guide →</Link></p>
        </div>
      </section>

      <section className="section" style={{ paddingTop: 0 }}>
        <div className="wrap">
          <div className="cta-band">
            <div><h2>Ready to get bonded?</h2><p>{promise.apply}. {promise.quote}.</p></div>
            <div className="actions">
              <Link className="btn btn-primary btn-lg" href="/get-quote">Start my quote</Link>
              <a className="btn btn-ghost btn-lg" href={site.phoneHref}><Phone /> {site.phone}</a>
            </div>
          </div>
        </div>
      </section>

      <PartnerStrip />
    </>
  );
}

import Link from 'next/link';
import { site, promise } from '@/lib/site';
import { Phone } from './Icons';

export default function CtaBand({ title = 'Ready to get bonded?', href = '/get-quote' }: { title?: string; href?: string }) {
  return (
    <section className="section">
      <div className="wrap">
        <div className="cta-band">
          <div><h2>{title}</h2><p>{promise.apply}. {promise.quote}.</p></div>
          <div className="actions">
            <Link className="btn btn-primary btn-lg" href={href}>Start my quote</Link>
            <a className="btn btn-ghost btn-lg" href={site.phoneHref}><Phone /> {site.phone}</a>
          </div>
        </div>
      </div>
    </section>
  );
}

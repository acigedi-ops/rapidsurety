'use client';
import { useMemo, useState } from 'react';
import Link from 'next/link';
import { bonds, categories, obligeeFinder } from '@/lib/bonds';

export default function BondFinder() {
  const [query, setQuery] = useState('');
  const [who, setWho] = useState<number | null>(null);
  const list = useMemo(() => {
    const ql = query.trim().toLowerCase();
    return bonds.filter((b) => {
      if (who !== null && !obligeeFinder[who].cats.includes(b.cat)) return false;
      if (!ql) return true;
      return [b.name, b.obligee, ...b.aka].join(' ').toLowerCase().includes(ql);
    });
  }, [query, who]);
  return (
    <>
      <p className="label" style={{ fontWeight: 600, marginBottom: 8 }}>Who asked you to get a bond?</p>
      <div className="chips">
        {obligeeFinder.map((o, i) => (
          <button key={o.label} type="button" className="chip" aria-pressed={who === i} onClick={() => setWho(who === i ? null : i)}>{o.label}</button>
        ))}
      </div>
      <label htmlFor="bond-search" className="sr-only">Search bonds</label>
      <input id="bond-search" className="search" type="search" placeholder="Search, e.g. roofing, dealer, BMC-84, notary" value={query} onChange={(e) => setQuery(e.target.value)} />
      {categories.map((c) => {
        const items = list.filter((b) => b.cat === c.id);
        if (!items.length) return null;
        return (
          <div key={c.id}>
            <h2 className="cat-title">{c.name}</h2>
            <div className="bond-list">
              {items.map((b) => (
                <Link key={b.slug} className="bond-row" href={`/wa/${b.slug}`}>
                  <div><strong>{b.name}</strong><span>{b.obligee}</span></div>
                  <span className="bond-amt">{b.amount}</span>
                </Link>
              ))}
            </div>
          </div>
        );
      })}
      {!list.length && <p className="empty">No match. <Link href="/get-quote?bond=not-sure">Tell us what you were asked for</Link> and we will find it.</p>}
    </>
  );
}

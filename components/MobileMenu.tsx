'use client';
import { useState } from 'react';
import Link from 'next/link';

export default function MobileMenu({ links, phone, phoneHref }: { links: [string, string][]; phone: string; phoneHref: string }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button className="menu-btn" type="button" aria-expanded={open} aria-controls="mobile-nav" aria-label={open ? 'Close menu' : 'Open menu'} onClick={() => setOpen(!open)}>
        <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">{open ? <path d="M6 6l12 12M18 6 6 18" /> : <path d="M4 6h16M4 12h16M4 18h16" />}</svg>
      </button>
      {open && (
        <nav id="mobile-nav" className="mobile-nav" aria-label="Mobile" style={{ position: 'absolute', left: 0, right: 0, top: 68, background: '#fff', boxShadow: '0 12px 24px rgba(0,0,0,0.08)' }}>
          {links.map(([href, label]) => (
            <Link key={href} href={href} onClick={() => setOpen(false)}>{label}</Link>
          ))}
          <Link href="/account" onClick={() => setOpen(false)}>Client login</Link>
          <a href={phoneHref}>Call {phone}</a>
          <Link className="btn btn-primary" href="/get-quote" onClick={() => setOpen(false)}>Get a quote</Link>
        </nav>
      )}
    </>
  );
}

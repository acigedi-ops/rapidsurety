import Link from 'next/link';

export default function NotFound() {
  return (
    <main className="auth-box" style={{ textAlign: 'center' }}>
      <h1>Page not found</h1>
      <p className="muted">That page doesn&apos;t exist or has moved.</p>
      <p style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
        <Link className="btn btn-primary" href="/get-quote">Get a quote</Link>
        <Link className="btn btn-outline" href="/find-bond">Find your bond</Link>
      </p>
    </main>
  );
}

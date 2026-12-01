'use client';
import { useActionState } from 'react';
import Link from 'next/link';
import { staffLogin, type ActionState } from '@/lib/actions/portal';
import { Logo } from '@/components/Icons';

export default function StaffLogin() {
  const [state, action, pending] = useActionState<ActionState, FormData>(staffLogin, {});
  return (
    <main style={{ minHeight: '100vh', background: 'var(--bg-soft)', padding: '1px 16px' }}>
      <div className="auth-box">
        <Link href="/" style={{ textDecoration: 'none' }}><Logo /></Link>
        <h1 style={{ marginTop: 20 }}>Agency &amp; admin login</h1>
        <p className="muted small">Bond customers: use the <Link href="/account/login">client login</Link> instead.</p>
        <form className="form" action={action}>
          <div className="field"><label htmlFor="email">Email</label><input id="email" name="email" type="email" required autoComplete="username" /></div>
          <div className="field"><label htmlFor="password">Password</label><input id="password" name="password" type="password" required autoComplete="current-password" /></div>
          {state.error && <p className="error" role="alert">{state.error}</p>}
          <button className="btn btn-primary" type="submit" disabled={pending}>{pending ? 'Signing in…' : 'Sign in'}</button>
        </form>
        <p className="small muted" style={{ marginTop: 16 }}>Want to sell bonds with us? <Link href="/become-agent">Become a partner agency</Link></p>
      </div>
    </main>
  );
}

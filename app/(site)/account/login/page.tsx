'use client';
import { useActionState } from 'react';
import { requestCode, verifyCode, type LoginState } from '@/lib/actions/account';

export default function ClientLogin() {
  const [askState, askAction, askPending] = useActionState<LoginState, FormData>(requestCode, { step: 'ask' });
  const [codeState, codeAction, codePending] = useActionState<LoginState, FormData>(verifyCode, { step: 'code' });
  const onCode = askState.step === 'code';
  return (
    <div className="wrap">
      <div className="auth-box">
        <h1>Client login</h1>
        {!onCode ? (
          <>
            <p className="muted small">Track your application, see when your bond was filed, and download your documents. We&apos;ll send you a one-time code, so there&apos;s no password to remember.</p>
            <form className="form" action={askAction}>
              <div className="field"><label htmlFor="identifier">Email or mobile number</label><input id="identifier" name="identifier" required autoComplete="email" placeholder="you@business.com or (206) 555-0123" /></div>
              {askState.error && <p className="error" role="alert">{askState.error}</p>}
              <button className="btn btn-primary" type="submit" disabled={askPending}>{askPending ? 'Sending…' : 'Send me a code'}</button>
            </form>
          </>
        ) : (
          <>
            <p className="muted small">If {askState.identifier} is on an application, we just sent a 6-digit code to that {askState.sentTo}. It expires in 10 minutes.</p>
            <form className="form" action={codeAction}>
              <input type="hidden" name="identifier" value={askState.identifier} />
              <div className="field"><label htmlFor="code">6-digit code</label><input id="code" name="code" inputMode="numeric" autoComplete="one-time-code" maxLength={7} required autoFocus /></div>
              {codeState.error && <p className="error" role="alert">{codeState.error}</p>}
              <button className="btn btn-primary" type="submit" disabled={codePending}>{codePending ? 'Checking…' : 'Log in'}</button>
            </form>
            <p className="small" style={{ marginTop: 12 }}><a href="/account/login">Use a different email or number</a></p>
          </>
        )}
      </div>
    </div>
  );
}

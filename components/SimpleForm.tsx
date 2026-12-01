'use client';
import { useActionState } from 'react';
import type { FormState } from '@/lib/actions/public';

export default function SimpleForm({ action, children, submitLabel, success }: {
  action: (s: FormState, f: FormData) => Promise<FormState>;
  children: React.ReactNode;
  submitLabel: string;
  success: string;
}) {
  const [state, formAction, pending] = useActionState(action, {});
  if (state.ok) return <div className="alert alert-ok" role="status">{success}</div>;
  return (
    <form className="form" action={formAction}>
      {children}
      <input type="text" name="company" tabIndex={-1} autoComplete="off" aria-hidden="true" style={{ position: 'absolute', left: -9999 }} />
      {state.error && <p className="error" role="alert">{state.error}</p>}
      <div><button className="btn btn-primary" type="submit" disabled={pending}>{pending ? 'Sending…' : submitLabel}</button></div>
    </form>
  );
}

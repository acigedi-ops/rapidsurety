'use client';
import { useActionState, useEffect, useRef } from 'react';
import type { ActionState } from '@/lib/actions/portal';

export default function ActionForm({ action, children, submitLabel, className = 'form', resetOnSuccess = true, inline = false, confirm }: {
  action: (s: ActionState, f: FormData) => Promise<ActionState>;
  children?: React.ReactNode;
  submitLabel: string;
  className?: string;
  resetOnSuccess?: boolean;
  inline?: boolean;
  confirm?: string;
}) {
  const [state, formAction, pending] = useActionState(action, {});
  const ref = useRef<HTMLFormElement>(null);
  useEffect(() => { if (state.ok && resetOnSuccess && !state.secret) ref.current?.reset(); }, [state, resetOnSuccess]);
  return (
    <form ref={ref} className={inline ? 'inline-form' : className} action={formAction} onSubmit={(e) => { if (confirm && !window.confirm(confirm)) e.preventDefault(); }}>
      {children}
      <div><button className="btn btn-primary btn-sm" type="submit" disabled={pending}>{pending ? 'Saving…' : submitLabel}</button></div>
      {state.error && <p className="error" role="alert" style={{ margin: 0 }}>{state.error}</p>}
      {state.ok && state.message && (
        <div className="alert alert-ok" role="status" style={{ width: '100%' }}>
          {state.message} {state.secret && <code style={{ fontSize: '1rem', fontWeight: 700, userSelect: 'all' }}>{state.secret}</code>}
        </div>
      )}
    </form>
  );
}

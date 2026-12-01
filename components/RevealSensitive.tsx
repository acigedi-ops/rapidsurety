'use client';
import { useState } from 'react';
import { revealSensitive } from '@/lib/actions/portal';

export default function RevealSensitive({ id, names }: { id: string; names: string[] }) {
  const [data, setData] = useState<{ dob: string; ssn: string }[] | null>(null);
  const [busy, setBusy] = useState(false);
  if (!data) {
    return <button type="button" className="btn btn-outline btn-sm" disabled={busy} onClick={async () => { setBusy(true); const r = await revealSensitive(id); setData(r.owners || []); setBusy(false); }}>{busy ? 'Decrypting…' : 'Show SSN & date of birth (logged)'}</button>;
  }
  return (
    <div className="alert alert-warn">
      {data.map((o, i) => (
        <div key={i}><strong>{names[i] || `Owner ${i + 1}`}:</strong> SSN {o.ssn ? `${o.ssn.slice(0, 3)}-${o.ssn.slice(3, 5)}-${o.ssn.slice(5)}` : '—'} · DOB {o.dob || '—'}</div>
      ))}
      <button type="button" className="link-btn small" onClick={() => setData(null)}>Hide</button>
    </div>
  );
}

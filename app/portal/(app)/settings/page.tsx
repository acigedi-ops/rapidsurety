import { requireStaff } from '@/lib/auth';
import { q } from '@/lib/db';
import { fmtDateTime } from '@/lib/status';
import ActionForm from '@/components/ActionForm';
import { changePassword, createAdmin } from '@/lib/actions/portal';

export default async function Settings() {
  const u = await requireStaff();
  const admins = u.role === 'admin' ? await q<{ id: string; name: string; email: string; last_login_at: string | null }>(`select id, name, email, last_login_at from users where role = 'admin' order by created_at`) : [];
  return (
    <>
      <h1>Settings</h1>
      <div className="grid-2" style={{ alignItems: 'start' }}>
        <div className="panel">
          <h2>Change your password</h2>
          <ActionForm action={changePassword} submitLabel="Update password">
            <div className="field"><label htmlFor="current">Current password</label><input id="current" name="current" type="password" required autoComplete="current-password" /></div>
            <div className="field"><label htmlFor="next">New password (10+ characters)</label><input id="next" name="next" type="password" required minLength={10} autoComplete="new-password" /></div>
          </ActionForm>
        </div>
        {u.role === 'admin' && (
          <div className="panel">
            <h2>Admins</h2>
            <ul className="doc-list" style={{ marginBottom: 12 }}>{admins.map((a) => <li key={a.id}><span>{a.name}<br /><span className="small muted">{a.email}</span></span><span className="small muted">{a.last_login_at ? `last in ${fmtDateTime(a.last_login_at)}` : 'never signed in'}</span></li>)}</ul>
            <ActionForm action={createAdmin} submitLabel="Add admin" resetOnSuccess={false}>
              <div className="field"><label htmlFor="an">Name</label><input id="an" name="name" required /></div>
              <div className="field"><label htmlFor="ae">Email</label><input id="ae" name="email" type="email" required /></div>
            </ActionForm>
          </div>
        )}
      </div>
    </>
  );
}

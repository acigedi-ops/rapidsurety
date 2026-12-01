import ApplyWizard from '@/components/ApplyWizard';
import { requireStaff } from '@/lib/auth';

export default async function NewApplication() {
  const u = await requireStaff();
  return (
    <>
      <h1>New application</h1>
      <p className="muted">Submit an application on a client&apos;s behalf{u.role === 'agency' ? `. It will be credited to ${u.agency_name}` : ''}. The client gets a confirmation and can track it in their client account.</p>
      <ApplyWizard staffMode />
    </>
  );
}

'use server';
import { z } from 'zod';
import bcrypt from 'bcryptjs';
import crypto from 'node:crypto';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { one, q } from '@/lib/db';
import { createStaffSession, endSession, requireStaff, agencyScope, type StaffUser } from '@/lib/auth';
import { decryptJson } from '@/lib/crypto';
import { notifyClient, notifyStaff, sendEmail } from '@/lib/notify';
import { STATUSES, clientStatusText, type Status } from '@/lib/status';

export type ActionState = { ok?: boolean; error?: string; message?: string; secret?: string };

// ---------- auth ----------
export async function staffLogin(_: ActionState, form: FormData): Promise<ActionState> {
  const email = String(form.get('email') || '').trim().toLowerCase();
  const password = String(form.get('password') || '');
  const u = await one<{ id: string; password_hash: string; active: boolean }>('select id, password_hash, active from users where email = $1', [email]);
  // constant-ish time: always run a bcrypt compare
  const ok = await bcrypt.compare(password, u?.password_hash || '$2a$12$invalidinvalidinvalidinvalidinvalidinvalidinvalidinvali');
  if (!u || !ok || !u.active) return { error: 'Email or password is incorrect.' };
  await q('update users set last_login_at = now() where id = $1', [u.id]);
  await createStaffSession(u.id);
  redirect('/portal');
}

export async function staffLogout() {
  await endSession('staff');
  redirect('/portal/login');
}

export async function changePassword(_: ActionState, form: FormData): Promise<ActionState> {
  const u = await requireStaff();
  const current = String(form.get('current') || '');
  const next = String(form.get('next') || '');
  if (next.length < 10) return { error: 'Use at least 10 characters.' };
  const row = await one<{ password_hash: string }>('select password_hash from users where id = $1', [u.id]);
  if (!row || !(await bcrypt.compare(current, row.password_hash))) return { error: 'Current password is incorrect.' };
  await q('update users set password_hash = $2 where id = $1', [u.id, await bcrypt.hash(next, 12)]);
  return { ok: true, message: 'Password updated.' };
}

// ---------- helpers ----------
async function loadApp(u: StaffUser, id: string) {
  const app = await one<{ id: string; ref: string; status: Status; bond_name: string; agency_id: string | null; contact_name: string; email: string; phone: string; business_name: string; sms_ok: boolean }>(
    `select a.id, a.ref, a.status, a.bond_name, a.agency_id, c.contact_name, c.email, c.phone, c.business_name, c.sms_ok
       from applications a join clients c on c.id = a.client_id
      where a.id = $1 and ($2::uuid is null or a.agency_id = $2)`,
    [id, agencyScope(u)],
  );
  if (!app) throw new Error('Application not found');
  return app;
}

async function addEvent(appId: string, u: StaffUser, kind: string, body: string, clientVisible: boolean, status: Status | null = null) {
  await q(
    'insert into events (application_id, kind, status, body, client_visible, actor_user_id, actor_label) values ($1,$2,$3,$4,$5,$6,$7)',
    [appId, kind, status, body, clientVisible, u.id, u.name],
  );
}

async function setStatus(appId: string, u: StaffUser, status: Status, body?: string) {
  await q('update applications set status = $2, updated_at = now() where id = $1', [appId, status]);
  await addEvent(appId, u, 'status', body || clientStatusText[status], true, status);
}

const path = (id: string) => `/portal/applications/${id}`;

// ---------- application actions ----------
export async function addNote(id: string, _: ActionState, form: FormData): Promise<ActionState> {
  const u = await requireStaff();
  await loadApp(u, id);
  const body = String(form.get('body') || '').trim();
  if (!body) return { error: 'Write a note first.' };
  await addEvent(id, u, 'note', body.slice(0, 5000), false);
  if (u.role === 'agency') await notifyStaff(`Agency note on ${id}`, `${u.name} (${u.agency_name}): ${body}`);
  revalidatePath(path(id));
  return { ok: true };
}

export async function changeStatus(id: string, _: ActionState, form: FormData): Promise<ActionState> {
  const u = await requireStaff('admin');
  const app = await loadApp(u, id);
  const status = String(form.get('status')) as Status;
  if (!STATUSES.includes(status)) return { error: 'Unknown status' };
  const note = String(form.get('note') || '').trim();
  await setStatus(id, u, status, note || undefined);
  if (status === 'info_requested') await notifyClient(app, 'info_requested', note || 'please call us at your convenience.');
  revalidatePath(path(id));
  return { ok: true };
}

const quoteSchema = z.object({
  carrier: z.string().trim().min(1, 'Carrier is required').max(120),
  market: z.string().trim().max(120).optional(),
  premium: z.coerce.number().positive('Premium must be more than $0'),
  fee: z.coerce.number().min(0).default(0),
  term: z.coerce.number().int().min(1).max(60).default(12),
  notes: z.string().trim().max(1000).optional(),
});

export async function addQuote(id: string, _: ActionState, form: FormData): Promise<ActionState> {
  const u = await requireStaff('admin');
  await loadApp(u, id);
  const p = quoteSchema.safeParse(Object.fromEntries(form));
  if (!p.success) return { error: p.error.issues[0].message };
  await q('insert into quotes (application_id, carrier, market, premium_cents, fee_cents, term_months, notes) values ($1,$2,$3,$4,$5,$6,$7)', [
    id, p.data.carrier, p.data.market || null, Math.round(p.data.premium * 100), Math.round(p.data.fee * 100), p.data.term, p.data.notes || null,
  ]);
  await addEvent(id, u, 'note', `Quote option added: ${p.data.carrier}${p.data.market ? ` via ${p.data.market}` : ''}, $${p.data.premium.toFixed(2)}`, false);
  revalidatePath(path(id));
  return { ok: true };
}

export async function deleteQuote(id: string, quoteId: string) {
  const u = await requireStaff('admin');
  await loadApp(u, id);
  await q(`delete from quotes where id = $1 and application_id = $2 and status = 'draft'`, [quoteId, id]);
  revalidatePath(path(id));
}

export async function sendQuotes(id: string) {
  const u = await requireStaff('admin');
  const app = await loadApp(u, id);
  const rows = await q(`update quotes set status = 'sent', sent_at = now() where application_id = $1 and status = 'draft' returning id`, [id]);
  if (!rows.length) return;
  await setStatus(id, u, 'quoted', rows.length > 1 ? `Your quote is ready: ${rows.length} options to compare` : 'Your quote is ready');
  await notifyClient(app, 'quoted');
  revalidatePath(path(id));
}

export async function revealSensitive(id: string): Promise<{ owners?: { dob: string; ssn: string }[]; error?: string }> {
  const u = await requireStaff('admin');
  await loadApp(u, id);
  const row = await one<{ sensitive: Buffer | null }>('select sensitive from applications where id = $1', [id]);
  await addEvent(id, u, 'view_sensitive', 'Viewed SSN / date of birth', false);
  return { owners: decryptJson<{ dob: string; ssn: string }[]>(row?.sensitive ?? null) || [] };
}

const MAX_UPLOAD = 10 * 1024 * 1024;
export async function uploadDocument(id: string, _: ActionState, form: FormData): Promise<ActionState> {
  const u = await requireStaff();
  const app = await loadApp(u, id);
  const file = form.get('file');
  const kind = String(form.get('kind') || 'other');
  const clientVisible = form.get('client_visible') === 'on';
  if (!(file instanceof File) || file.size === 0) return { error: 'Choose a file to upload.' };
  if (file.size > MAX_UPLOAD) return { error: 'Files must be under 10 MB.' };
  if (!/^(application\/pdf|image\/(png|jpeg)|application\/vnd\.openxmlformats-officedocument\.wordprocessingml\.document)$/.test(file.type)) return { error: 'Upload a PDF, PNG, JPG or Word document.' };
  const buf = Buffer.from(await file.arrayBuffer());
  await q('insert into documents (application_id, kind, filename, mime, size_bytes, content, client_visible, uploaded_by) values ($1,$2,$3,$4,$5,$6,$7,$8)', [
    id, kind, file.name.slice(0, 200), file.type, file.size, buf, clientVisible, u.id,
  ]);
  await addEvent(id, u, 'document', `Document added: ${file.name}`, clientVisible);
  if (kind === 'bond' && clientVisible && !['issued', 'filed'].includes(app.status)) {
    await setStatus(id, u, 'issued');
    await notifyClient(app, 'issued');
  }
  revalidatePath(path(id));
  return { ok: true };
}

export async function deleteDocument(id: string, docId: string) {
  const u = await requireStaff('admin');
  await loadApp(u, id);
  const d = await one<{ filename: string }>('delete from documents where id = $1 and application_id = $2 returning filename', [docId, id]);
  if (d) await addEvent(id, u, 'note', `Document removed: ${d.filename}`, false);
  revalidatePath(path(id));
}

const bondSchema = z.object({
  bond_number: z.string().trim().max(80).optional(),
  carrier: z.string().trim().max(120).optional(),
  effective_date: z.string().trim().max(10).optional(),
  expiry_date: z.string().trim().max(10).optional(),
  filed_with: z.string().trim().max(120).optional(),
  filing_method: z.enum(['', 'e-filed', 'emailed', 'mailed', 'client-filed']).optional(),
  filed_at: z.string().trim().max(10).optional(),
  filing_confirmation: z.string().trim().max(200).optional(),
});

export async function saveBond(id: string, _: ActionState, form: FormData): Promise<ActionState> {
  const u = await requireStaff('admin');
  const app = await loadApp(u, id);
  const p = bondSchema.safeParse(Object.fromEntries(form));
  if (!p.success) return { error: p.error.issues[0].message };
  const d = p.data;
  const before = await one<{ filed_at: string | null }>('select filed_at from bonds_issued where application_id = $1', [id]);
  await q(
    `insert into bonds_issued (application_id, bond_number, carrier, effective_date, expiry_date, filed_with, filing_method, filed_at, filing_confirmation)
     values ($1,$2,$3,nullif($4,'')::date,nullif($5,'')::date,$6,nullif($7,''),nullif($8,'')::timestamptz,$9)
     on conflict (application_id) do update set bond_number = excluded.bond_number, carrier = excluded.carrier, effective_date = excluded.effective_date,
       expiry_date = excluded.expiry_date, filed_with = excluded.filed_with, filing_method = excluded.filing_method, filed_at = excluded.filed_at,
       filing_confirmation = excluded.filing_confirmation`,
    [id, d.bond_number || null, d.carrier || null, d.effective_date || '', d.expiry_date || '', d.filed_with || null, d.filing_method || '', d.filed_at || '', d.filing_confirmation || null],
  );
  if (d.filed_at && !before?.filed_at) {
    const how = d.filing_method ? ` (${d.filing_method})` : '';
    const with_ = d.filed_with || 'the agency';
    await setStatus(id, u, 'filed', `Filed with ${with_}${how}${d.filing_confirmation ? `, confirmation ${d.filing_confirmation}` : ''}`);
    await notifyClient(app, 'filed', with_);
  } else {
    await addEvent(id, u, 'note', 'Bond details updated', false);
  }
  revalidatePath(path(id));
  return { ok: true, message: 'Saved.' };
}

export async function assignToMe(id: string) {
  const u = await requireStaff('admin');
  const app = await loadApp(u, id);
  await q('update applications set assigned_to = $2 where id = $1', [id, u.id]);
  if (app.status === 'submitted') await setStatus(id, u, 'in_review');
  revalidatePath(path(id));
}

// ---------- agencies (admin) ----------
const agencySchema = z.object({
  name: z.string().trim().min(1, 'Agency name is required').max(200),
  contact_name: z.string().trim().min(1, 'Contact name is required').max(200),
  email: z.string().trim().email('Valid email required'),
  phone: z.string().trim().max(40).optional(),
  license_number: z.string().trim().max(80).optional(),
  commission_pct: z.coerce.number().min(0).max(100).default(0),
  request_id: z.string().optional(),
});

const slugify = (s: string) => s.toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'agency';

export async function createAgency(_: ActionState, form: FormData): Promise<ActionState> {
  const u = await requireStaff('admin');
  const p = agencySchema.safeParse(Object.fromEntries(form));
  if (!p.success) return { error: p.error.issues[0].message };
  const d = p.data;
  const email = d.email.toLowerCase();
  if (await one('select 1 from users where email = $1', [email])) return { error: 'A login with that email already exists.' };
  let slug = slugify(d.name);
  if (await one('select 1 from agencies where slug = $1', [slug])) slug = `${slug}-${crypto.randomBytes(2).toString('hex')}`;
  const ag = await one<{ id: string }>(
    `insert into agencies (name, slug, contact_name, email, phone, license_number, commission_pct, status) values ($1,$2,$3,$4,$5,$6,$7,'active') returning id`,
    [d.name, slug, d.contact_name, email, d.phone || null, d.license_number || null, d.commission_pct],
  );
  const password = crypto.randomBytes(9).toString('base64url');
  await q(`insert into users (email, name, password_hash, role, agency_id) values ($1,$2,$3,'agency',$4)`, [email, d.contact_name, await bcrypt.hash(password, 12), ag!.id]);
  if (d.request_id) await q(`update agency_requests set status = 'approved' where id = $1`, [d.request_id]);
  const site = process.env.SITE_URL || 'https://rapidsurety.com';
  await sendEmail(email, 'Your Rapid Surety partner portal is ready',
    `Hi ${d.contact_name.split(' ')[0]},\n\nYour agency is approved. Log in at ${site}/portal/login with this email. ${u.name} will share your temporary password separately.\n\nYour application link for clients: ${site}/get-quote?agency=${slug}\n\nRapid Surety`);
  revalidatePath('/portal/agencies');
  return { ok: true, message: `Agency created. Temporary password for ${email} (shown once, share it privately):`, secret: password };
}

export async function setAgencyStatus(agencyId: string, status: 'active' | 'suspended') {
  await requireStaff('admin');
  await q('update agencies set status = $2 where id = $1', [agencyId, status]);
  revalidatePath('/portal/agencies');
}

export async function dismissRequest(requestId: string) {
  await requireStaff('admin');
  await q(`update agency_requests set status = 'dismissed' where id = $1`, [requestId]);
  revalidatePath('/portal/agencies');
}

export async function createAdmin(_: ActionState, form: FormData): Promise<ActionState> {
  await requireStaff('admin');
  const email = String(form.get('email') || '').trim().toLowerCase();
  const name = String(form.get('name') || '').trim();
  if (!name || !/^\S+@\S+\.\S+$/.test(email)) return { error: 'Name and a valid email are required.' };
  if (await one('select 1 from users where email = $1', [email])) return { error: 'A login with that email already exists.' };
  const password = crypto.randomBytes(9).toString('base64url');
  await q(`insert into users (email, name, password_hash, role) values ($1,$2,$3,'admin')`, [email, name, await bcrypt.hash(password, 12)]);
  revalidatePath('/portal/settings');
  return { ok: true, message: `Admin login created for ${email}. Temporary password (shown once):`, secret: password };
}

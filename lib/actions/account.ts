'use server';
import bcrypt from 'bcryptjs';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { one, q } from '@/lib/db';
import { createClientSession, endSession, requireClient } from '@/lib/auth';
import { sixDigitCode } from '@/lib/crypto';
import { sendEmail, sendSms, notifyStaff } from '@/lib/notify';

export type LoginState = { step: 'ask' | 'code'; identifier?: string; error?: string; sentTo?: string };

const digits = (s: string) => s.replace(/\D/g, '').replace(/^1(?=\d{10}$)/, '');

async function findClients(identifier: string) {
  const id = identifier.trim();
  if (id.includes('@')) return q<{ id: string; email: string; phone: string }>('select id, email, phone from clients where lower(email) = lower($1)', [id]);
  const d = digits(id);
  if (d.length !== 10) return [];
  return q<{ id: string; email: string; phone: string }>(`select id, email, phone from clients where regexp_replace(phone, '\\D', '', 'g') in ($1, '1' || $1)`, [d]);
}

export async function requestCode(_: LoginState, form: FormData): Promise<LoginState> {
  const identifier = String(form.get('identifier') || '').trim();
  if (!identifier) return { step: 'ask', error: 'Enter the email or mobile number on your application.' };
  const clients = await findClients(identifier);
  const byEmail = identifier.includes('@');
  if (clients.length) {
    const recent = await one<{ n: string }>(`select count(*) as n from login_codes where client_id = any($1) and created_at > now() - interval '15 minutes'`, [clients.map((c) => c.id)]);
    if (Number(recent?.n) >= 5) return { step: 'ask', error: 'Too many codes requested. Please wait 15 minutes and try again.' };
    const code = sixDigitCode();
    const hash = await bcrypt.hash(code, 10);
    for (const c of clients) {
      await q(`insert into login_codes (client_id, code_hash, expires_at) values ($1, $2, now() + interval '10 minutes')`, [c.id, hash]);
    }
    const text = `Your Rapid Surety login code is ${code}. It expires in 10 minutes. If you didn't ask for it, ignore this message.`;
    if (byEmail) await sendEmail(clients[0].email, `Your login code: ${code}`, text);
    else await sendSms(clients[0].phone, text);
  }
  // Same answer whether or not we found an account, so nobody can probe who is a customer.
  return { step: 'code', identifier, sentTo: byEmail ? 'email' : 'phone' };
}

export async function verifyCode(_: LoginState, form: FormData): Promise<LoginState> {
  const identifier = String(form.get('identifier') || '');
  const code = String(form.get('code') || '').replace(/\D/g, '');
  const fail = (error: string): LoginState => ({ step: 'code', identifier, error, sentTo: identifier.includes('@') ? 'email' : 'phone' });
  if (code.length !== 6) return fail('Enter the 6-digit code.');
  const clients = await findClients(identifier);
  if (!clients.length) return fail('That code is not valid. Request a new one.');
  const codes = await q<{ id: string; client_id: string; code_hash: string; attempts: number }>(
    `select id, client_id, code_hash, attempts from login_codes where client_id = any($1) and used_at is null and expires_at > now() order by created_at desc limit 5`,
    [clients.map((c) => c.id)],
  );
  for (const c of codes) {
    if (c.attempts >= 5) continue;
    if (await bcrypt.compare(code, c.code_hash)) {
      await q('update login_codes set used_at = now() where code_hash = $1', [c.code_hash]);
      await createClientSession(c.client_id);
      redirect('/account');
    }
  }
  if (codes.length) await q('update login_codes set attempts = attempts + 1 where id = any($1)', [codes.map((c) => c.id)]);
  return fail('That code is not valid or has expired.');
}

export async function clientLogout() {
  await endSession('client');
  redirect('/account/login');
}

export async function acceptQuote(quoteId: string) {
  const c = await requireClient();
  const row = await one<{ application_id: string; ref: string; carrier: string; premium_cents: number; status: string; app_status: string }>(
    `select qt.application_id, a.ref, qt.carrier, qt.premium_cents, qt.status, a.status as app_status
       from quotes qt join applications a on a.id = qt.application_id where qt.id = $1 and a.client_id = $2`,
    [quoteId, c.id],
  );
  if (!row || row.status !== 'sent' || row.app_status !== 'quoted') return;
  await q(`update quotes set status = 'accepted', accepted_at = now() where id = $1`, [quoteId]);
  await q(`update quotes set status = 'expired' where application_id = $1 and id <> $2 and status = 'sent'`, [row.application_id, quoteId]);
  await q(`update applications set status = 'accepted', updated_at = now() where id = $1`, [row.application_id]);
  await q(`insert into events (application_id, kind, status, body, client_visible, actor_label) values ($1, 'status', 'accepted', $2, true, $3)`, [
    row.application_id, `Quote accepted: ${row.carrier}`, c.contact_name,
  ]);
  await notifyStaff(`Quote accepted ${row.ref}`, `${c.business_name} accepted the ${row.carrier} quote. Send payment and e-sign links.`);
  revalidatePath(`/account/${row.ref}`);
}

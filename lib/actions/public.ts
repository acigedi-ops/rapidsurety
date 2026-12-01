'use server';
import { z } from 'zod';
import { q } from '@/lib/db';
import { notifyStaff } from '@/lib/notify';

export type FormState = { ok?: boolean; error?: string };

const contactSchema = z.object({
  name: z.string().trim().min(1, 'Please enter your name').max(200),
  email: z.string().trim().email('Please enter a valid email').max(200),
  phone: z.string().trim().max(40).optional(),
  message: z.string().trim().min(5, 'Please add a short message').max(5000),
  company: z.string().max(0).optional(), // honeypot
});

export async function submitContact(_: FormState, form: FormData): Promise<FormState> {
  const parsed = contactSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const d = parsed.data;
  await q('insert into contact_messages (name, email, phone, message) values ($1,$2,$3,$4)', [d.name, d.email, d.phone || null, d.message]);
  await notifyStaff(`Website message from ${d.name}`, `${d.message}\n\n${d.email} ${d.phone || ''}`);
  return { ok: true };
}

const agencySchema = z.object({
  agency: z.string().trim().min(1, 'Please enter your agency name').max(200),
  name: z.string().trim().min(1, 'Please enter your name').max(200),
  email: z.string().trim().email('Please enter a valid email').max(200),
  phone: z.string().trim().min(7, 'Please enter a phone number').max(40),
  state: z.string().trim().max(40).optional(),
  license: z.string().trim().max(80).optional(),
  volume: z.string().trim().max(80).optional(),
  notes: z.string().trim().max(5000).optional(),
  company: z.string().max(0).optional(),
});

export async function submitAgencyRequest(_: FormState, form: FormData): Promise<FormState> {
  const parsed = agencySchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const { company: _hp, ...data } = parsed.data;
  await q('insert into agency_requests (data) values ($1)', [data]);
  await notifyStaff(`New partner agency request: ${data.agency}`, `${data.name}, ${data.email}, ${data.phone}. Review it in the admin portal.`);
  return { ok: true };
}

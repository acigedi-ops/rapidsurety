'use server';
import { z } from 'zod';
import { headers } from 'next/headers';
import { one, q } from '@/lib/db';
import { encryptJson, makeRef } from '@/lib/crypto';
import { bondBySlug } from '@/lib/bonds';
import { notifyClient, notifyStaff } from '@/lib/notify';
import { getStaff } from '@/lib/auth';

const owner = z.object({
  name: z.string().trim().min(1, 'Each owner needs a name').max(200),
  title: z.string().trim().max(100).optional().default(''),
  ownership: z.string().trim().max(10).optional().default(''),
  address: z.string().trim().max(300).optional().default(''),
  dob: z.string().trim().max(20).optional().default(''),
  ssn: z.string().trim().max(20).optional().default(''),
});

const schema = z.object({
  bond: z.string().min(1, 'Please choose a bond'),
  bondOther: z.string().trim().max(500).optional().default(''),
  business: z.object({
    legalName: z.string().trim().min(1, 'Please enter the legal business name').max(300),
    dba: z.string().trim().max(300).optional().default(''),
    entity: z.string().trim().max(60).optional().default(''),
    ubi: z.string().trim().max(40).optional().default(''),
    address: z.string().trim().min(1, 'Please enter the business address').max(300),
    city: z.string().trim().min(1, 'Please enter the city').max(100),
    state: z.string().trim().max(20).default('WA'),
    zip: z.string().trim().min(5, 'Please enter the ZIP code').max(10),
    years: z.string().trim().max(20).optional().default(''),
    license: z.string().trim().max(60).optional().default(''),
  }),
  owners: z.array(owner).min(1, 'Please add at least one owner').max(6),
  details: z.object({
    neededBy: z.string().trim().max(20).optional().default(''),
    amount: z.string().trim().max(60).optional().default(''),
    contractAmount: z.string().trim().max(60).optional().default(''),
    projectName: z.string().trim().max(300).optional().default(''),
    obligeeName: z.string().trim().max(300).optional().default(''),
    renewal: z.string().trim().max(10).optional().default(''),
    notes: z.string().trim().max(3000).optional().default(''),
  }),
  contact: z.object({
    name: z.string().trim().min(1, 'Please enter your name').max(200),
    email: z.string().trim().email('Please enter a valid email').max(200),
    phone: z.string().trim().min(10, 'Please enter a 10-digit phone number').max(30),
    smsOk: z.boolean().default(true),
  }),
  consents: z.object({ accurate: z.literal(true, { message: 'Please confirm the information is accurate' }), credit: z.boolean(), terms: z.literal(true, { message: 'Please accept the terms' }) }),
  agency: z.string().trim().max(80).optional().default(''),
});

export type ApplyInput = z.input<typeof schema>;
export type ApplyResult = { ok: true; ref: string } | { ok: false; error: string };

export async function submitApplication(input: ApplyInput): Promise<ApplyResult> {
  const parsed = schema.safeParse(input);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0].message };
  const d = parsed.data;
  const bond = bondBySlug(d.bond);
  const bondName = bond ? bond.name : d.bond === 'not-sure' ? 'Not sure — help me find my bond' : 'Other bond';

  // Attribution: a logged-in agency user, or a partner's application link (?agency=slug)
  const staff = await getStaff();
  let agencyId: string | null = staff?.role === 'agency' ? staff.agency_id : null;
  let source = staff ? (staff.role === 'agency' ? 'agency-portal' : 'admin') : 'website';
  if (!agencyId && d.agency) {
    const ag = await one<{ id: string }>(`select id from agencies where slug = $1 and status = 'active'`, [d.agency]);
    if (ag) { agencyId = ag.id; source = 'agency-link'; }
  }

  const email = d.contact.email.toLowerCase();
  let client = await one<{ id: string }>('select id from clients where lower(email) = $1 order by created_at limit 1', [email]);
  if (client) {
    await q('update clients set business_name = $2, contact_name = $3, phone = $4, sms_ok = $5 where id = $1', [client.id, d.business.legalName, d.contact.name, d.contact.phone, d.contact.smsOk]);
  } else {
    client = await one<{ id: string }>(
      'insert into clients (business_name, contact_name, email, phone, sms_ok, agency_id) values ($1,$2,$3,$4,$5,$6) returning id',
      [d.business.legalName, d.contact.name, email, d.contact.phone, d.contact.smsOk, agencyId],
    );
  }

  const sensitive = d.owners.map((o) => ({ dob: o.dob, ssn: o.ssn.replace(/\D/g, '') }));
  const publicOwners = d.owners.map(({ ssn, dob, ...rest }) => ({ ...rest, ssnLast4: ssn.replace(/\D/g, '').slice(-4), hasDob: !!dob }));
  const h = await headers();
  const data = {
    bondOther: d.bondOther,
    business: d.business,
    owners: publicOwners,
    details: d.details,
    contact: { ...d.contact, email },
    consents: { ...d.consents, at: new Date().toISOString(), ip: h.get('x-forwarded-for')?.split(',')[0] || null },
  };

  let ref = makeRef();
  for (let i = 0; i < 3; i++) {
    const exists = await one('select 1 from applications where ref = $1', [ref]);
    if (!exists) break;
    ref = makeRef();
  }
  const app = await one<{ id: string }>(
    `insert into applications (ref, client_id, agency_id, bond_slug, bond_name, bond_amount, data, sensitive, source)
     values ($1,$2,$3,$4,$5,$6,$7,$8,$9) returning id`,
    [ref, client!.id, agencyId, d.bond, bondName, bond?.amount || d.details.amount || null, data, encryptJson(sensitive), source],
  );
  await q(
    `insert into events (application_id, kind, status, body, client_visible, actor_user_id, actor_label) values ($1,'status','submitted',$2,true,$3,$4)`,
    [app!.id, 'Application submitted', staff?.id || null, staff ? staff.name : d.contact.name],
  );

  const info = { ref, bond_name: bondName, contact_name: d.contact.name, email, phone: d.contact.phone, business_name: d.business.legalName, sms_ok: d.contact.smsOk };
  await Promise.all([
    notifyClient(info, 'submitted'),
    notifyStaff(`New application ${ref}: ${bondName}`, `${d.business.legalName} (${d.contact.name}, ${d.contact.phone}). Open: ${process.env.SITE_URL || ''}/portal/applications/${app!.id}`),
  ]);
  return { ok: true, ref };
}

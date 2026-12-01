import 'server-only';
import { site } from './site';

const siteUrl = () => process.env.SITE_URL || site.url;

export async function sendEmail(to: string, subject: string, text: string) {
  const key = process.env.RESEND_API_KEY;
  if (!key) {
    console.log(`[email:not-configured] to=${to} subject=${subject}\n${text}`);
    return { ok: false, skipped: true };
  }
  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from: process.env.EMAIL_FROM || 'Rapid Surety <quotes@rapidsurety.com>', to, subject, text, reply_to: site.email }),
    });
    if (!res.ok) console.error('[email] failed', res.status, await res.text());
    return { ok: res.ok };
  } catch (e) {
    console.error('[email] error', e);
    return { ok: false };
  }
}

export async function sendSms(to: string, body: string) {
  const sid = process.env.TWILIO_ACCOUNT_SID, token = process.env.TWILIO_AUTH_TOKEN, from = process.env.TWILIO_FROM_NUMBER;
  const phone = toE164(to);
  if (!sid || !token || !from || !phone) {
    console.log(`[sms:not-configured] to=${to}\n${body}`);
    return { ok: false, skipped: true };
  }
  try {
    const res = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${sid}/Messages.json`, {
      method: 'POST',
      headers: { Authorization: 'Basic ' + Buffer.from(`${sid}:${token}`).toString('base64'), 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ To: phone, From: from, Body: body }),
    });
    if (!res.ok) console.error('[sms] failed', res.status, await res.text());
    return { ok: res.ok };
  } catch (e) {
    console.error('[sms] error', e);
    return { ok: false };
  }
}

export function toE164(phone: string) {
  const d = phone.replace(/\D/g, '');
  if (d.length === 10) return '+1' + d;
  if (d.length === 11 && d.startsWith('1')) return '+' + d;
  return null;
}

type AppInfo = { ref: string; bond_name: string; contact_name: string; email: string; phone: string; business_name: string; sms_ok?: boolean };

export async function notifyClient(app: AppInfo, kind: 'submitted' | 'info_requested' | 'quoted' | 'issued' | 'filed', extra = '') {
  const portal = `${siteUrl()}/account`;
  const first = app.contact_name.split(' ')[0];
  const msgs: Record<typeof kind, [string, string]> = {
    submitted: [`We received your ${app.bond_name} application (${app.ref})`, `Hi ${first}, we received your ${app.bond_name} application for ${app.business_name}. A licensed agent is reviewing it now. Quotes usually take 20–30 minutes during business hours (${site.hours}). Track it any time: ${portal}`],
    info_requested: [`We need a little more information (${app.ref})`, `Hi ${first}, to finish quoting your ${app.bond_name} we need a bit more information: ${extra} Reply to this message or call ${site.phone}. Track your application: ${portal}`],
    quoted: [`Your ${app.bond_name} quote is ready (${app.ref})`, `Hi ${first}, your ${app.bond_name} quote is ready. Review it and accept here: ${portal}`],
    issued: [`Your bond is issued (${app.ref})`, `Hi ${first}, your ${app.bond_name} has been issued. Download it any time from your account: ${portal}`],
    filed: [`Your bond was filed (${app.ref})`, `Hi ${first}, your ${app.bond_name} was filed with ${extra}. Details and documents: ${portal}`],
  };
  const [subject, text] = msgs[kind];
  await Promise.all([sendEmail(app.email, subject, text), app.sms_ok === false ? null : sendSms(app.phone, text)]);
}

export async function notifyStaff(subject: string, text: string) {
  const email = process.env.AGENT_ALERT_EMAIL || site.email;
  const phone = process.env.AGENT_ALERT_PHONE;
  await Promise.all([sendEmail(email, subject, text), phone ? sendSms(phone, `${subject}\n${text}`.slice(0, 600)) : null]);
}

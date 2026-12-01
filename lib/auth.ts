import 'server-only';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { one, q } from './db';
import { randomToken, sha256 } from './crypto';

export type StaffUser = { id: string; email: string; name: string; role: 'admin' | 'agency'; agency_id: string | null; agency_name: string | null };
export type ClientUser = { id: string; business_name: string; contact_name: string; email: string; phone: string };

const STAFF_COOKIE = 'rs_staff';
const CLIENT_COOKIE = 'rs_client';

async function createSession(kind: 'staff' | 'client', id: string, days: number) {
  const token = randomToken();
  const expires = new Date(Date.now() + days * 864e5);
  await q(
    `insert into sessions (id, ${kind === 'staff' ? 'user_id' : 'client_id'}, expires_at) values ($1, $2, $3)`,
    [sha256(token), id, expires],
  );
  (await cookies()).set(kind === 'staff' ? STAFF_COOKIE : CLIENT_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    expires,
  });
}

export const createStaffSession = (userId: string) => createSession('staff', userId, 7);
export const createClientSession = (clientId: string) => createSession('client', clientId, 30);

export async function endSession(kind: 'staff' | 'client') {
  const jar = await cookies();
  const name = kind === 'staff' ? STAFF_COOKIE : CLIENT_COOKIE;
  const token = jar.get(name)?.value;
  if (token) await q('delete from sessions where id = $1', [sha256(token)]);
  jar.delete(name);
}

export async function getStaff(): Promise<StaffUser | null> {
  const token = (await cookies()).get(STAFF_COOKIE)?.value;
  if (!token) return null;
  return one<StaffUser>(
    `select u.id, u.email, u.name, u.role, u.agency_id, a.name as agency_name
       from sessions s join users u on u.id = s.user_id left join agencies a on a.id = u.agency_id
      where s.id = $1 and s.expires_at > now() and u.active
        and (u.role = 'admin' or a.status = 'active')`,
    [sha256(token)],
  );
}

export async function getClient(): Promise<ClientUser | null> {
  const token = (await cookies()).get(CLIENT_COOKIE)?.value;
  if (!token) return null;
  return one<ClientUser>(
    `select c.id, c.business_name, c.contact_name, c.email, c.phone
       from sessions s join clients c on c.id = s.client_id
      where s.id = $1 and s.expires_at > now()`,
    [sha256(token)],
  );
}

export async function requireStaff(role?: 'admin') {
  const u = await getStaff();
  if (!u) redirect('/portal/login');
  if (role === 'admin' && u.role !== 'admin') redirect('/portal');
  return u;
}

export async function requireClient() {
  const c = await getClient();
  if (!c) redirect('/account/login');
  return c;
}

// Agency users only ever see their own agency's records. Admins see everything (null = no filter).
// Use in SQL as: ($n::uuid is null or a.agency_id = $n)
export const agencyScope = (u: StaffUser) => (u.role === 'admin' ? null : u.agency_id);

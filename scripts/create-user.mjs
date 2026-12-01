// Create a staff login. Usage:
//   node scripts/create-user.mjs admin you@rapidsurety.com "Your Name"
// Prints a temporary password once. Change it after first login.
import crypto from 'node:crypto';
import pg from 'pg';
import bcrypt from 'bcryptjs';

const [role, email, name] = process.argv.slice(2);
if (role !== 'admin' || !email || !name) { console.error('Usage: node scripts/create-user.mjs admin <email> "<name>"'); process.exit(1); }
const url = process.env.DATABASE_URL;
const local = /localhost|127\.0\.0\.1|host=\/tmp/.test(url || '') || !(url || '').includes('.');
const client = new pg.Client({ connectionString: url, ssl: local ? undefined : { rejectUnauthorized: false } });
const password = process.env.INITIAL_PASSWORD || crypto.randomBytes(9).toString('base64url');
await client.connect();
await client.query(
  `insert into users (email, name, password_hash, role) values ($1,$2,$3,'admin')
   on conflict (email) do update set password_hash = excluded.password_hash, active = true`,
  [email.toLowerCase(), name, await bcrypt.hash(password, 12)],
);
await client.end();
console.log(`Admin login ready: ${email}\nTemporary password: ${password}`);

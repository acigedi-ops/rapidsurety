// Applies db/schema.sql. Safe to run on every deploy.
import fs from 'node:fs';
import path from 'node:path';
import pg from 'pg';

const url = process.env.DATABASE_URL;
if (!url) { console.error('DATABASE_URL is not set'); process.exit(1); }
const local = /localhost|127\.0\.0\.1|host=\/tmp/.test(url) || !url.includes('.');
const client = new pg.Client({ connectionString: url, ssl: local ? undefined : { rejectUnauthorized: false } });
const sql = fs.readFileSync(path.join(path.dirname(new URL(import.meta.url).pathname), '..', 'db', 'schema.sql'), 'utf8');
await client.connect();
await client.query(sql);

// First admin on a fresh database (hosts with no shell). Only runs while no admin exists,
// so it never overwrites a login. Remove the BOOTSTRAP_ADMIN_* variables after first sign-in.
const bEmail = process.env.BOOTSTRAP_ADMIN_EMAIL, bHash = process.env.BOOTSTRAP_ADMIN_PASSWORD_HASH;
if (bEmail && bHash) {
  const { rows } = await client.query("select 1 from users where role = 'admin' limit 1");
  if (!rows.length) {
    await client.query("insert into users (email, name, password_hash, role) values ($1,$2,$3,'admin')",
      [bEmail.toLowerCase(), process.env.BOOTSTRAP_ADMIN_NAME || 'Admin', bHash]);
    console.log(`Created first admin: ${bEmail}`);
  }
}
await client.end();
console.log('Database schema is up to date.');

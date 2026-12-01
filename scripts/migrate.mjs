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
await client.end();
console.log('Database schema is up to date.');

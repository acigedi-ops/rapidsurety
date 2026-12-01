import crypto from 'node:crypto';

function key() {
  const hex = process.env.DATA_ENCRYPTION_KEY || '';
  if (!/^[0-9a-f]{64}$/i.test(hex)) throw new Error('DATA_ENCRYPTION_KEY must be 64 hex characters');
  return Buffer.from(hex, 'hex');
}

// AES-256-GCM: [12-byte iv][16-byte tag][ciphertext]
export function encryptJson(value: unknown): Buffer {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', key(), iv);
  const enc = Buffer.concat([cipher.update(JSON.stringify(value), 'utf8'), cipher.final()]);
  return Buffer.concat([iv, cipher.getAuthTag(), enc]);
}

export function decryptJson<T = unknown>(buf: Buffer | null): T | null {
  if (!buf) return null;
  const iv = buf.subarray(0, 12);
  const tag = buf.subarray(12, 28);
  const decipher = crypto.createDecipheriv('aes-256-gcm', key(), iv);
  decipher.setAuthTag(tag);
  const dec = Buffer.concat([decipher.update(buf.subarray(28)), decipher.final()]);
  return JSON.parse(dec.toString('utf8')) as T;
}

export const sha256 = (s: string) => crypto.createHash('sha256').update(s).digest('hex');
export const randomToken = (bytes = 32) => crypto.randomBytes(bytes).toString('base64url');

export function makeRef() {
  const alphabet = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
  const b = crypto.randomBytes(5);
  return 'RS-' + Array.from(b, (x) => alphabet[x % alphabet.length]).join('');
}

export function sixDigitCode() {
  return String(crypto.randomInt(0, 1_000_000)).padStart(6, '0');
}

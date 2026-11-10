import crypto from 'node:crypto';
import { DEMO_CREDENTIALS } from './env';

export const DEMO_COOKIE = 'hamvatan_demo_staff';

function secret() {
  return process.env.DEMO_SESSION_SECRET || `hamvatan-preview::${DEMO_CREDENTIALS.password}`;
}

function base64url(input) {
  return Buffer.from(input).toString('base64url');
}

export function signDemoSession(payload, ttlMs = 8 * 3600 * 1000) {
  const body = { ...payload, exp: Date.now() + ttlMs };
  const data = base64url(JSON.stringify(body));
  const signature = crypto.createHmac('sha256', secret()).update(data).digest('base64url');
  return `${data}.${signature}`;
}

export function verifyDemoSession(value) {
  if (!value || typeof value !== 'string' || !value.includes('.')) return null;
  const [data, signature] = value.split('.');
  const expected = crypto.createHmac('sha256', secret()).update(data).digest('base64url');
  const a = Buffer.from(signature || '');
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    const payload = JSON.parse(Buffer.from(data, 'base64url').toString('utf8'));
    if (!payload?.exp || payload.exp < Date.now()) return null;
    return payload;
  } catch {
    return null;
  }
}

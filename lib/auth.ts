import { cookies } from 'next/headers';
import crypto from 'crypto';

export type User = { email: string; role: 'admin' | 'user' };

const secret = () => process.env.SESSION_SECRET ?? 'dev-secret-mude-isto';
const sign = (v: string) =>
  crypto.createHmac('sha256', secret()).update(v).digest('hex');

export function safeEqual(a: string, b: string) {
  const A = Buffer.from(a);
  const B = Buffer.from(b);
  return A.length === B.length && crypto.timingSafeEqual(A, B);
}

export function hashPassword(password: string, salt: string) {
  return crypto.scryptSync(password, salt, 32).toString('hex');
}

export function createSession(user: User) {
  const payload = Buffer.from(JSON.stringify(user)).toString('base64url');
  cookies().set('session', `${payload}.${sign(payload)}`, {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 60 * 24 * 7,
  });
}

export function getUser(): User | null {
  const value = cookies().get('session')?.value;
  if (!value) return null;
  const [payload, signature] = value.split('.');
  if (!payload || !signature || !safeEqual(signature, sign(payload))) return null;
  try {
    return JSON.parse(Buffer.from(payload, 'base64url').toString()) as User;
  } catch {
    return null;
  }
}

export function destroySession() {
  cookies().delete('session');
}

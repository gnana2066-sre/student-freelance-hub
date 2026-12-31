import crypto from 'node:crypto';
import jwt from 'jsonwebtoken';
import { config } from '../config.js';
import type { SafeUser, UserRecord, UserRole } from '../types.js';

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, expectedHex] = parts;
  const derived = crypto.scryptSync(password, salt, 64);
  const expected = Buffer.from(expectedHex, 'hex');
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

export interface TokenPayload {
  sub: string;
  role: UserRole;
  email: string;
}

export function signToken(user: Pick<UserRecord, 'id' | 'role' | 'email'>): string {
  return jwt.sign(
    { sub: user.id, role: user.role, email: user.email } satisfies TokenPayload,
    config.jwtSecret,
    { expiresIn: config.jwtExpiresIn as jwt.SignOptions['expiresIn'] }
  );
}

export function verifyToken(token: string): TokenPayload {
  const decoded = jwt.verify(token, config.jwtSecret);
  if (typeof decoded !== 'object' || !decoded || !('sub' in decoded)) {
    throw new Error('Invalid token payload');
  }
  return decoded as TokenPayload;
}

export function toSafeUser(user: UserRecord): SafeUser {
  return {
    id: user.id,
    email: user.email,
    fullName: user.fullName,
    role: user.role,
    username: user.username,
    avatarUrl: user.avatarUrl,
    isActive: user.isActive,
    isSample: user.isSample,
    createdAt: user.createdAt,
  };
}

export function slugifyUsername(name: string): string {
  const base = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 28) || 'user';
  const suffix = crypto.randomBytes(2).toString('hex');
  return `${base}-${suffix}`;
}

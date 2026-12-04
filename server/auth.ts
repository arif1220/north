import crypto from 'node:crypto';
import type express from 'express';
import { db, runInTransaction } from './db.js';

const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000;
const RATE_WINDOW_MS = 15 * 60 * 1000;
const MAX_AUTH_ATTEMPTS = 15;

interface UserRow {
  id: number;
  username: string;
  password_hash: string;
  role: string;
}

interface SessionRow {
  token_hash: string;
  user_id: number;
  username: string;
  expires_at: number;
}

const attemptMap = new Map<string, { count: number; resetAt: number }>();

export function checkAuthRateLimit(req: express.Request): boolean {
  const ip = req.ip || req.socket.remoteAddress || 'unknown';
  const now = Date.now();
  const entry = attemptMap.get(ip);
  if (!entry || now > entry.resetAt) {
    attemptMap.set(ip, { count: 1, resetAt: now + RATE_WINDOW_MS });
    return true;
  }
  if (entry.count >= MAX_AUTH_ATTEMPTS) {
    return false;
  }
  entry.count += 1;
  return true;
}

export function clearAuthRateLimit(req: express.Request) {
  const ip = req.ip || req.socket.remoteAddress || 'unknown';
  attemptMap.delete(ip);
}

function hashToken(rawToken: string): string {
  return crypto.createHash('sha256').update(rawToken).digest('hex');
}

function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `scrypt:${salt}:${derived}`;
}

function verifyPasswordHash(password: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 3 || parts[0] !== 'scrypt') return false;
  const [, salt, hexDigest] = parts;
  const derived = crypto.scryptSync(password, salt, 64);
  const expected = Buffer.from(hexDigest, 'hex');
  return derived.length === expected.length && crypto.timingSafeEqual(derived, expected);
}

function timingSafeCompareStrings(a: string, b: string): boolean {
  const digestA = crypto.createHash('sha256').update(a).digest();
  const digestB = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(digestA, digestB);
}

export function getEnvAdminConfig(): { username: string; password: string } {
  return {
    username: (process.env.ADMIN_USERNAME || 'admin').trim() || 'admin',
    password: process.env.ADMIN_PASSWORD || ''
  };
}

export function hasConfiguredAdmin(): boolean {
  if (getEnvAdminConfig().password) return true;
  const row = db.prepare('SELECT COUNT(*) AS count FROM users').get() as { count: number };
  return row.count > 0;
}

function ensureEnvShadowUser(username: string): UserRow {
  const now = new Date().toISOString();
  const existing = db.prepare('SELECT id, username, password_hash, role FROM users WHERE LOWER(username) = LOWER(?) LIMIT 1').get(username) as unknown as UserRow | undefined;
  if (existing) return existing;

  // Placeholder non-loginable hash for env-controlled account FK integrity
  const placeholderHash = hashPassword(crypto.randomBytes(32).toString('hex'));
  const info = db.prepare(
    'INSERT INTO users (username, password_hash, role, created_at, updated_at) VALUES (?, ?, ?, ?, ?)'
  ).run(username, placeholderHash, 'admin', now, now);
  return {
    id: Number(info.lastInsertRowid),
    username,
    password_hash: placeholderHash,
    role: 'admin'
  };
}

export function claimFirstAdmin(usernameInput: string, password: string): { user: { id: number; username: string; role: string }; token: string } {
  const username = usernameInput.trim().slice(0, 80) || 'admin';
  const now = new Date().toISOString();
  const pwHash = hashPassword(password);

  return runInTransaction(() => {
    const countRow = db.prepare('SELECT COUNT(*) AS count FROM users').get() as { count: number };
    if (countRow.count > 0 || getEnvAdminConfig().password) {
      throw new Error('ALREADY_CONFIGURED');
    }

    const info = db.prepare(
      'INSERT INTO users (username, password_hash, role, created_at, updated_at) VALUES (?, ?, ?, ?, ?)'
    ).run(username, pwHash, 'admin', now, now);

    const user = { id: Number(info.lastInsertRowid), username, role: 'admin' };
    const token = createAdminSession(user.id, user.username);
    return { user, token };
  });
}

export function authenticateAdmin(usernameInput: string, password: string): { user: { id: number; username: string; role: string }; token: string } | null {
  const submittedUser = (usernameInput || 'admin').trim();
  const envCfg = getEnvAdminConfig();

  // Configured ADMIN_PASSWORD env var takes authoritative priority
  if (envCfg.password) {
    if (
      submittedUser.toLowerCase() === envCfg.username.toLowerCase() &&
      timingSafeCompareStrings(password, envCfg.password)
    ) {
      const user = ensureEnvShadowUser(envCfg.username);
      const token = createAdminSession(user.id, user.username);
      return { user: { id: user.id, username: user.username, role: user.role }, token };
    }
    return null;
  }

  const user = db.prepare(
    'SELECT id, username, password_hash, role FROM users WHERE LOWER(username) = LOWER(?) LIMIT 1'
  ).get(submittedUser) as unknown as UserRow | undefined;

  if (!user || !verifyPasswordHash(password, user.password_hash)) {
    return null;
  }

  const token = createAdminSession(user.id, user.username);
  return { user: { id: user.id, username: user.username, role: user.role }, token };
}

export function updateAdminPassword(userId: number, currentPassword: string, newPassword: string): { success: boolean; error?: string } {
  const envCfg = getEnvAdminConfig();
  if (envCfg.password) {
    return {
      success: false,
      error: 'Admin password is controlled by ADMIN_PASSWORD environment variable. Update it in Settings -> Secrets.'
    };
  }

  const user = db.prepare('SELECT id, username, password_hash, role FROM users WHERE id = ? LIMIT 1').get(userId) as unknown as UserRow | undefined;
  if (!user || !verifyPasswordHash(currentPassword, user.password_hash)) {
    return { success: false, error: 'Current admin password is incorrect.' };
  }

  const now = new Date().toISOString();
  const newHash = hashPassword(newPassword);
  db.prepare('UPDATE users SET password_hash = ?, updated_at = ? WHERE id = ?').run(newHash, now, userId);
  return { success: true };
}

export function createAdminSession(userId: number, username: string): string {
  const rawToken = crypto.randomBytes(32).toString('hex');
  const tokenDigest = hashToken(rawToken);
  const nowMs = Date.now();
  const nowIso = new Date(nowMs).toISOString();

  // Prune expired sessions occasionally
  db.prepare('DELETE FROM admin_sessions WHERE expires_at <= ?').run(nowMs);
  db.prepare(
    'INSERT INTO admin_sessions (token_hash, user_id, username, expires_at, created_at) VALUES (?, ?, ?, ?, ?)'
  ).run(tokenDigest, userId, username, nowMs + SESSION_TTL_MS, nowIso);

  return rawToken;
}

export function getBearerToken(req: express.Request): string {
  const header = req.headers.authorization || '';
  const match = header.match(/^Bearer\s+(.+)$/i);
  return match ? match[1].trim() : '';
}

export function getAuthenticatedSession(req: express.Request): { userId: number; username: string; role: string } | null {
  const token = getBearerToken(req);
  if (token.length < 32) return null;

  const tokenDigest = hashToken(token);
  const nowMs = Date.now();
  const session = db.prepare(
    'SELECT token_hash, user_id, username, expires_at FROM admin_sessions WHERE token_hash = ? LIMIT 1'
  ).get(tokenDigest) as unknown as SessionRow | undefined;

  if (!session) return null;
  if (session.expires_at <= nowMs) {
    db.prepare('DELETE FROM admin_sessions WHERE token_hash = ?').run(tokenDigest);
    return null;
  }

  return { userId: session.user_id, username: session.username, role: 'admin' };
}

export function isAuthenticatedAdmin(req: express.Request): boolean {
  return getAuthenticatedSession(req) !== null;
}

export function revokeAdminSession(req: express.Request) {
  const token = getBearerToken(req);
  if (!token) return;
  db.prepare('DELETE FROM admin_sessions WHERE token_hash = ?').run(hashToken(token));
}

export function requireAdminAuth(req: express.Request, res: express.Response, next: express.NextFunction) {
  const session = getAuthenticatedSession(req);
  if (!session) {
    return res.status(401).json({ success: false, error: 'Unauthorized: Valid admin session required' });
  }
  (req as express.Request & { adminSession?: typeof session }).adminSession = session;
  next();
}

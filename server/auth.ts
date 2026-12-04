import crypto from 'node:crypto';
import type express from 'express';
import { db, listAllUsers, runInTransaction } from './db.js';
import { UserAccount } from '../src/types/index.js';
import { sanitizeText } from './validators.js';

const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000;
const RATE_WINDOW_MS = 15 * 60 * 1000;
const MAX_AUTH_ATTEMPTS = 15;

interface UserRow {
  id: number;
  username: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  province: string;
  password_hash: string;
  role: string;
  status: string;
  notes: string;
  created_at: string;
  updated_at: string;
}

interface SessionRow {
  token_hash: string;
  user_id: number;
  username: string;
  expires_at: number;
  role: string;
  status: string;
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

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `scrypt:${salt}:${derived}`;
}

export function verifyPasswordHash(password: string, storedHash: string): boolean {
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

function mapUserRowToPublic(row: UserRow): UserAccount {
  return {
    id: row.id,
    name: row.name || row.username,
    username: row.username,
    email: row.email || '',
    phone: row.phone || '',
    address: row.address || '',
    city: row.city || '',
    province: row.province || 'ON',
    role: row.role === 'admin' ? 'admin' : 'customer',
    status: row.status === 'suspended' ? 'suspended' : 'active',
    notes: row.notes || undefined,
    hasPassword: Boolean(row.password_hash),
    createdAt: row.created_at,
    updatedAt: row.updated_at
  };
}

export function getEnvAdminConfig(): { username: string; password: string } {
  return {
    username: (process.env.ADMIN_USERNAME || 'admin').trim() || 'admin',
    password: process.env.ADMIN_PASSWORD || ''
  };
}

export function hasConfiguredAdmin(): boolean {
  if (getEnvAdminConfig().password) return true;
  const row = db.prepare("SELECT COUNT(*) AS count FROM users WHERE role = 'admin'").get() as { count: number };
  return row.count > 0;
}

function ensureEnvShadowUser(username: string): UserRow {
  const now = new Date().toISOString();
  const existing = db
    .prepare("SELECT * FROM users WHERE LOWER(username) = LOWER(?) AND role = 'admin' LIMIT 1")
    .get(username) as unknown as UserRow | undefined;
  if (existing) return existing;

  // Placeholder non-loginable hash for env-controlled account FK integrity
  const placeholderHash = hashPassword(crypto.randomBytes(32).toString('hex'));
  const info = db
    .prepare(
      "INSERT INTO users (username, name, email, password_hash, role, status, created_at, updated_at) VALUES (?, 'North Haven Admin', '', ?, 'admin', 'active', ?, ?)"
    )
    .run(username, placeholderHash, now, now);

  return db
    .prepare('SELECT * FROM users WHERE id = ? LIMIT 1')
    .get(Number(info.lastInsertRowid)) as unknown as UserRow;
}

export function claimFirstAdmin(
  usernameInput: string,
  password: string
): { user: { id: number; username: string; role: string }; token: string } {
  const username = usernameInput.trim().slice(0, 80) || 'admin';
  const now = new Date().toISOString();
  const pwHash = hashPassword(password);

  return runInTransaction(() => {
    const countRow = db
      .prepare("SELECT COUNT(*) AS count FROM users WHERE role = 'admin'")
      .get() as { count: number };
    if (countRow.count > 0 || getEnvAdminConfig().password) {
      throw new Error('ALREADY_CONFIGURED');
    }

    const info = db
      .prepare(
        "INSERT INTO users (username, name, password_hash, role, status, created_at, updated_at) VALUES (?, 'North Haven Administrator', ?, 'admin', 'active', ?, ?)"
      )
      .run(username, pwHash, now, now);

    const user = { id: Number(info.lastInsertRowid), username, role: 'admin' };
    const token = createUserSession(user.id, user.username);
    return { user, token };
  });
}

export function authenticateAdmin(
  usernameInput: string,
  password: string
): { user: { id: number; username: string; role: string }; token: string } | null {
  const submittedUser = (usernameInput || 'admin').trim();
  const envCfg = getEnvAdminConfig();

  // Configured ADMIN_PASSWORD env var takes authoritative priority
  if (envCfg.password) {
    if (
      submittedUser.toLowerCase() === envCfg.username.toLowerCase() &&
      timingSafeCompareStrings(password, envCfg.password)
    ) {
      const user = ensureEnvShadowUser(envCfg.username);
      const token = createUserSession(user.id, user.username);
      return { user: { id: user.id, username: user.username, role: user.role }, token };
    }
    return null;
  }

  const user = db
    .prepare(
      "SELECT * FROM users WHERE (LOWER(username) = LOWER(?) OR (email != '' AND LOWER(email) = LOWER(?))) AND role = 'admin' AND status = 'active' LIMIT 1"
    )
    .get(submittedUser, submittedUser) as unknown as UserRow | undefined;

  if (!user || !verifyPasswordHash(password, user.password_hash)) {
    return null;
  }

  const token = createUserSession(user.id, user.username);
  return { user: { id: user.id, username: user.username, role: user.role }, token };
}

export function updateAdminPassword(
  userId: number,
  currentPassword: string,
  newPassword: string
): { success: boolean; error?: string } {
  const envCfg = getEnvAdminConfig();
  if (envCfg.password) {
    return {
      success: false,
      error: 'Admin password is controlled by ADMIN_PASSWORD environment variable. Update it in Settings -> Secrets.'
    };
  }

  const user = db
    .prepare('SELECT * FROM users WHERE id = ? LIMIT 1')
    .get(userId) as unknown as UserRow | undefined;
  if (!user || !verifyPasswordHash(currentPassword, user.password_hash)) {
    return { success: false, error: 'Current admin password is incorrect.' };
  }

  const now = new Date().toISOString();
  const newHash = hashPassword(newPassword);
  db.prepare('UPDATE users SET password_hash = ?, updated_at = ? WHERE id = ?').run(newHash, now, userId);
  return { success: true };
}

// ---- Customer Auth & Profile ----
export function registerCustomer(input: {
  name: string;
  email: string;
  phone: string;
  password: string;
  address?: string;
  city?: string;
  province?: string;
}): { success: true; user: UserAccount; token: string } | { success: false; error: string } {
  const name = sanitizeText(input.name, 140);
  const email = sanitizeText(input.email, 160).toLowerCase();
  const phone = sanitizeText(input.phone, 60);
  const address = sanitizeText(input.address, 300);
  const city = sanitizeText(input.city, 120);
  const province = sanitizeText(input.province, 60) || 'ON';
  const password = String(input.password || '');

  if (!name || !email || !phone) {
    return { success: false, error: 'Full name, email, and phone number are required.' };
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { success: false, error: 'Please enter a valid email address.' };
  }
  if (password.length < 6) {
    return { success: false, error: 'Password must be at least 6 characters.' };
  }

  const existing = db
    .prepare('SELECT id FROM users WHERE LOWER(email) = LOWER(?) OR LOWER(username) = LOWER(?) LIMIT 1')
    .get(email, email) as { id: number } | undefined;
  if (existing) {
    return { success: false, error: 'An account with this email already exists.' };
  }

  const now = new Date().toISOString();
  const pwHash = hashPassword(password);
  const info = db
    .prepare(
      `INSERT INTO users (username, name, email, phone, address, city, province, password_hash, role, status, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'customer', 'active', ?, ?)`
    )
    .run(email, name, email, phone, address, city, province, pwHash, now, now);

  const created = db
    .prepare('SELECT * FROM users WHERE id = ? LIMIT 1')
    .get(Number(info.lastInsertRowid)) as unknown as UserRow;
  const token = createUserSession(created.id, created.username);
  return { success: true, user: mapUserRowToPublic(created), token };
}

export function authenticateCustomer(
  identifierInput: string,
  password: string
): { user: UserAccount; token: string } | null {
  const identifier = sanitizeText(identifierInput, 160);
  if (!identifier || !password) return null;

  const user = db
    .prepare(
      `SELECT * FROM users
       WHERE (LOWER(email) = LOWER(?) OR LOWER(username) = LOWER(?) OR phone = ?)
         AND status = 'active'
       LIMIT 1`
    )
    .get(identifier, identifier, identifier) as unknown as UserRow | undefined;

  if (!user || !verifyPasswordHash(password, user.password_hash)) {
    return null;
  }

  const token = createUserSession(user.id, user.username);
  return { user: mapUserRowToPublic(user), token };
}

export function updateCustomerProfile(
  userId: number,
  input: { name?: string; phone?: string; address?: string; city?: string; province?: string; newPassword?: string }
): UserAccount | null {
  const existing = db.prepare('SELECT * FROM users WHERE id = ? LIMIT 1').get(userId) as unknown as UserRow | undefined;
  if (!existing) return null;

  const now = new Date().toISOString();
  const name = sanitizeText(input.name, 140) || existing.name;
  const phone = sanitizeText(input.phone, 60) || existing.phone;
  const address = input.address !== undefined ? sanitizeText(input.address, 300) : existing.address;
  const city = input.city !== undefined ? sanitizeText(input.city, 120) : existing.city;
  const province = input.province !== undefined ? sanitizeText(input.province, 60) : existing.province;
  const pwHash =
    typeof input.newPassword === 'string' && input.newPassword.length >= 6
      ? hashPassword(input.newPassword)
      : existing.password_hash;

  db.prepare(
    `UPDATE users SET name = ?, phone = ?, address = ?, city = ?, province = ?, password_hash = ?, updated_at = ? WHERE id = ?`
  ).run(name, phone, address, city, province, pwHash, now, userId);

  const updated = db.prepare('SELECT * FROM users WHERE id = ? LIMIT 1').get(userId) as unknown as UserRow;
  return mapUserRowToPublic(updated);
}

// ---- Admin Full User CRUD ----
export function createUserByAdmin(input: {
  name: string;
  username?: string;
  email: string;
  phone: string;
  password: string;
  address?: string;
  city?: string;
  province?: string;
  role?: 'customer' | 'admin';
  status?: 'active' | 'suspended';
  notes?: string;
}): { success: true; user: UserAccount; users: UserAccount[] } | { success: false; error: string } {
  const name = sanitizeText(input.name, 140);
  const email = sanitizeText(input.email, 160).toLowerCase();
  const phone = sanitizeText(input.phone, 60);
  const username = sanitizeText(input.username, 120) || email || `user-${Date.now()}`;
  const password = String(input.password || '');
  const role = input.role === 'admin' ? 'admin' : 'customer';
  const status = input.status === 'suspended' ? 'suspended' : 'active';

  if (!name || (!email && !username)) {
    return { success: false, error: 'Name and email/username are required.' };
  }
  if (password.length < 6) {
    return { success: false, error: 'Password must be at least 6 characters.' };
  }

  const dup = db
    .prepare('SELECT id FROM users WHERE LOWER(username) = LOWER(?) OR (email != "" AND LOWER(email) = LOWER(?)) LIMIT 1')
    .get(username, email) as { id: number } | undefined;
  if (dup) {
    return { success: false, error: 'A user with this username or email already exists.' };
  }

  const now = new Date().toISOString();
  const info = db
    .prepare(
      `INSERT INTO users (username, name, email, phone, address, city, province, password_hash, role, status, notes, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      username,
      name,
      email,
      phone,
      sanitizeText(input.address, 300),
      sanitizeText(input.city, 120),
      sanitizeText(input.province, 60) || 'ON',
      hashPassword(password),
      role,
      status,
      sanitizeText(input.notes, 1000),
      now,
      now
    );

  const created = db
    .prepare('SELECT * FROM users WHERE id = ? LIMIT 1')
    .get(Number(info.lastInsertRowid)) as unknown as UserRow;
  return { success: true, user: mapUserRowToPublic(created), users: listAllUsers() };
}

export function updateUserByAdmin(
  targetId: number,
  input: {
    name?: string;
    username?: string;
    email?: string;
    phone?: string;
    password?: string;
    address?: string;
    city?: string;
    province?: string;
    role?: 'customer' | 'admin';
    status?: 'active' | 'suspended';
    notes?: string;
  },
  currentAdminId: number
): { success: true; user: UserAccount; users: UserAccount[] } | { success: false; error: string } {
  const existing = db.prepare('SELECT * FROM users WHERE id = ? LIMIT 1').get(targetId) as unknown as UserRow | undefined;
  if (!existing) {
    return { success: false, error: 'User not found.' };
  }

  const newRole = input.role === 'admin' ? 'admin' : input.role === 'customer' ? 'customer' : existing.role;
  const newStatus = input.status === 'suspended' ? 'suspended' : input.status === 'active' ? 'active' : existing.status;

  if (targetId === currentAdminId && (newRole !== 'admin' || newStatus !== 'active')) {
    return { success: false, error: 'You cannot demote or suspend your own active admin session.' };
  }

  const nextUsername = sanitizeText(input.username, 120) || existing.username;
  const nextEmail = input.email !== undefined ? sanitizeText(input.email, 160).toLowerCase() : existing.email;

  const conflict = db
    .prepare('SELECT id FROM users WHERE id != ? AND (LOWER(username) = LOWER(?) OR (email != "" AND LOWER(email) = LOWER(?))) LIMIT 1')
    .get(targetId, nextUsername, nextEmail) as { id: number } | undefined;
  if (conflict) {
    return { success: false, error: 'Another user already uses that username or email.' };
  }

  const now = new Date().toISOString();
  const nextPwHash =
    typeof input.password === 'string' && input.password.trim().length > 0
      ? (() => {
          if (input.password.trim().length < 6) {
            throw new Error('PASSWORD_TOO_SHORT');
          }
          return hashPassword(input.password.trim());
        })()
      : existing.password_hash;

  db.prepare(
    `UPDATE users SET
      username = ?, name = ?, email = ?, phone = ?, address = ?, city = ?, province = ?,
      password_hash = ?, role = ?, status = ?, notes = ?, updated_at = ?
     WHERE id = ?`
  ).run(
    nextUsername,
    sanitizeText(input.name, 140) || existing.name,
    nextEmail,
    input.phone !== undefined ? sanitizeText(input.phone, 60) : existing.phone,
    input.address !== undefined ? sanitizeText(input.address, 300) : existing.address,
    input.city !== undefined ? sanitizeText(input.city, 120) : existing.city,
    input.province !== undefined ? sanitizeText(input.province, 60) : existing.province,
    nextPwHash,
    newRole,
    newStatus,
    input.notes !== undefined ? sanitizeText(input.notes, 1000) : existing.notes,
    now,
    targetId
  );

  if (newStatus === 'suspended') {
    db.prepare('DELETE FROM admin_sessions WHERE user_id = ?').run(targetId);
  }

  const updated = db.prepare('SELECT * FROM users WHERE id = ? LIMIT 1').get(targetId) as unknown as UserRow;
  return { success: true, user: mapUserRowToPublic(updated), users: listAllUsers() };
}

export function deleteUserByAdmin(targetId: number, currentAdminId: number): { success: boolean; error?: string } {
  if (targetId === currentAdminId) {
    return { success: false, error: 'Cannot delete the currently logged-in administrator.' };
  }
  const res = db.prepare('DELETE FROM users WHERE id = ?').run(targetId);
  return { success: Number(res.changes) > 0 };
}

// ---- Sessions ----
export function createUserSession(userId: number, username: string): string {
  const rawToken = crypto.randomBytes(32).toString('hex');
  const tokenDigest = hashToken(rawToken);
  const nowMs = Date.now();
  const nowIso = new Date(nowMs).toISOString();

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

function getActiveSessionRow(req: express.Request): SessionRow | null {
  const token = getBearerToken(req);
  if (token.length < 32) return null;

  const tokenDigest = hashToken(token);
  const nowMs = Date.now();
  const session = db
    .prepare(
      `SELECT s.token_hash, s.user_id, s.username, s.expires_at, u.role, u.status
       FROM admin_sessions s
       JOIN users u ON s.user_id = u.id
       WHERE s.token_hash = ?
       LIMIT 1`
    )
    .get(tokenDigest) as unknown as SessionRow | undefined;

  if (!session) return null;
  if (session.expires_at <= nowMs || session.status !== 'active') {
    db.prepare('DELETE FROM admin_sessions WHERE token_hash = ?').run(tokenDigest);
    return null;
  }
  return session;
}

export function getAuthenticatedSession(req: express.Request): { userId: number; username: string; role: string } | null {
  const session = getActiveSessionRow(req);
  if (!session || session.role !== 'admin') return null;
  return { userId: session.user_id, username: session.username, role: 'admin' };
}

export function getCustomerSession(req: express.Request): UserAccount | null {
  const session = getActiveSessionRow(req);
  if (!session) return null;
  const user = db.prepare('SELECT * FROM users WHERE id = ? LIMIT 1').get(session.user_id) as unknown as UserRow | undefined;
  return user ? mapUserRowToPublic(user) : null;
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

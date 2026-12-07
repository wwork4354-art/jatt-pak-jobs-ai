import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import type { NextFunction, Request, Response } from 'express';
import type { AdminAuthMode } from '../src/types/jobs.ts';

const DATA_DIR = path.resolve(process.cwd(), 'data');
const ADMIN_CRED_FILE = path.join(DATA_DIR, 'admin.json');

// Ephemeral fallback signing key when SESSION_SECRET is not set
const EPHEMERAL_SIGNING_KEY = crypto.randomBytes(32).toString('hex');

function getSigningKey(): string {
  return process.env.SESSION_SECRET?.trim() || EPHEMERAL_SIGNING_KEY;
}

interface StoredAdminCredential {
  salt: string;
  hash: string;
  claimedAt: string;
}

function ensureDataDir(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function readStoredCredential(): StoredAdminCredential | null {
  try {
    if (!fs.existsSync(ADMIN_CRED_FILE)) return null;
    const raw = fs.readFileSync(ADMIN_CRED_FILE, 'utf-8');
    const parsed = JSON.parse(raw) as StoredAdminCredential;
    if (parsed && typeof parsed.salt === 'string' && typeof parsed.hash === 'string') {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

export function getAdminAuthMode(): AdminAuthMode {
  const envPass = process.env.ADMIN_PASSWORD?.trim();
  if (envPass && envPass.length > 0) {
    return 'env';
  }
  const stored = readStoredCredential();
  return stored ? 'claimed' : 'unclaimed';
}

function hashPasswordScrypt(password: string, salt: string): Buffer {
  return crypto.scryptSync(password, salt, 64);
}

function sha256Buffer(value: string): Buffer {
  return crypto.createHash('sha256').update(value, 'utf8').digest();
}

export function verifyAdminPassword(password: string): boolean {
  const envPass = process.env.ADMIN_PASSWORD?.trim();
  if (envPass && envPass.length > 0) {
    const a = sha256Buffer(password);
    const b = sha256Buffer(envPass);
    return crypto.timingSafeEqual(a, b);
  }
  const stored = readStoredCredential();
  if (!stored) return false;
  const candidate = hashPasswordScrypt(password, stored.salt);
  const expected = Buffer.from(stored.hash, 'hex');
  if (candidate.length !== expected.length) return false;
  return crypto.timingSafeEqual(candidate, expected);
}

export function claimFirstAdminPassword(password: string): { ok: true } | { ok: false; error: string } {
  const mode = getAdminAuthMode();
  if (mode === 'env') {
    return { ok: false, error: 'Admin password is already managed by environment configuration.' };
  }
  if (mode === 'claimed') {
    return { ok: false, error: 'Admin password has already been claimed.' };
  }
  if (password.length < 8) {
    return { ok: false, error: 'Password must be at least 8 characters long.' };
  }

  ensureDataDir();
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = hashPasswordScrypt(password, salt).toString('hex');
  const record: StoredAdminCredential = {
    salt,
    hash,
    claimedAt: new Date().toISOString(),
  };

  // Exclusive create flag prevents race conditions during initial setup
  try {
    fs.writeFileSync(ADMIN_CRED_FILE, JSON.stringify(record, null, 2), { flag: 'wx' });
    return { ok: true };
  } catch {
    return { ok: false, error: 'Admin password has already been claimed.' };
  }
}

interface TokenPayload {
  role: 'admin';
  iat: number;
  exp: number;
}

export function issueAdminToken(): string {
  const now = Date.now();
  const payload: TokenPayload = {
    role: 'admin',
    iat: now,
    exp: now + 8 * 60 * 60 * 1000, // 8 hours
  };
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto.createHmac('sha256', getSigningKey()).update(encoded).digest('base64url');
  return `${encoded}.${sig}`;
}

export function verifyAdminToken(token: string): boolean {
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [encoded, sig] = parts;
  if (!encoded || !sig) return false;

  const expectedSig = crypto.createHmac('sha256', getSigningKey()).update(encoded).digest('base64url');
  const sigBuf = Buffer.from(sig, 'utf8');
  const expectedBuf = Buffer.from(expectedSig, 'utf8');
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return false;
  }

  try {
    const payload = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as TokenPayload;
    if (payload.role !== 'admin' || typeof payload.exp !== 'number') return false;
    return Date.now() < payload.exp;
  } catch {
    return false;
  }
}

const loginAttempts = new Map<string, { count: number; resetAt: number }>();

export function checkAuthRateLimit(ip: string): boolean {
  const now = Date.now();
  const existing = loginAttempts.get(ip);
  if (!existing || now > existing.resetAt) {
    loginAttempts.set(ip, { count: 1, resetAt: now + 5 * 60 * 1000 });
    return true;
  }
  if (existing.count >= 8) {
    return false;
  }
  existing.count += 1;
  return true;
}

export function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Admin authentication required.' });
    return;
  }
  const token = authHeader.slice('Bearer '.length).trim();
  if (!verifyAdminToken(token)) {
    res.status(401).json({ error: 'Invalid or expired admin session.' });
    return;
  }
  next();
}

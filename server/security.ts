import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import bcrypt from 'bcryptjs';
import type { CookieOptions, NextFunction, Request, Response } from 'express';
import { getDb } from './db.ts';

export type AccountRole = 'USER' | 'JOURNALIST' | 'ADMIN';
export type LanguageCode = 'en' | 'kn' | 'hi';

export interface SafeAccount {
  id: string;
  fullName: string;
  email: string;
  role: AccountRole;
  bioIntro: string;
  avatarUrl: string;
  homeDistrict: string;
  interests: string[];
  preferredLanguage: LanguageCode;
  profilePublic: boolean;
  active: boolean;
  createdAt: string;
}

export interface AccountRow {
  id: string;
  full_name: string;
  email: string;
  password_hash: string;
  role: AccountRole;
  bio_intro: string;
  avatar_url?: string;
  home_district?: string;
  interests_json?: string;
  preferred_language: LanguageCode;
  profile_public?: number;
  active: number;
  session_version: number;
  created_at: string;
  updated_at: string;
}

export interface AuthenticatedRequest extends Request {
  user?: SafeAccount;
  sessionVersion?: number;
  sessionId?: string;
}

export const SESSION_COOKIE_NAME = 'hh_session';
const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 7; // 7 days
export const BCRYPT_ROUNDS = 12;

// Ephemeral in-memory fallback secret when SESSION_SECRET env var is unset (never written to disk)
let ephemeralSecret: string | null = null;
let warnedMissingSecret = false;

function getSessionSecret(): string {
  const envSecret = process.env.SESSION_SECRET?.trim() || '';
  if (envSecret.length >= 32) {
    return envSecret;
  }
  if (!warnedMissingSecret) {
    warnedMissingSecret = true;
    if (process.env.NODE_ENV === 'production') {
      console.warn(
        '[SECURITY WARNING] SESSION_SECRET is unset or shorter than 32 characters in production. Using an ephemeral in-memory secret; set SESSION_SECRET in your environment for persistent sessions.',
      );
    }
  }
  if (!ephemeralSecret) {
    ephemeralSecret = crypto.randomBytes(48).toString('hex');
  }
  return ephemeralSecret;
}

export function getClientIp(req: Request): string {
  return (req.headers['x-forwarded-for'] as string)?.split(',')[0]?.trim() || req.ip || 'unknown';
}

export function hashSecret(raw: string): string {
  return bcrypt.hashSync(raw, BCRYPT_ROUNDS);
}

export function verifySecret(raw: string, hash: string): boolean {
  try {
    return bcrypt.compareSync(raw, hash);
  } catch {
    return false;
  }
}

export function needsPasswordRehash(hash: string): boolean {
  try {
    return bcrypt.getRounds(hash) < BCRYPT_ROUNDS;
  } catch {
    return false;
  }
}

export function normalizeSecurityAnswer(raw: string): string {
  return raw.trim().toLowerCase().replace(/\s+/g, ' ');
}

export function normalizeEmail(raw: string): string {
  return raw.trim().toLowerCase();
}

export function isValidEmail(raw: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(raw.trim());
}

export function isSafeLocalMediaUrl(raw: string): boolean {
  if (!raw) return true;
  if (raw.length > 260 || raw.includes('..') || raw.includes('\\') || /\s/.test(raw) || raw.includes('?')) {
    return false;
  }
  if (raw.startsWith('/uploads/') || raw.startsWith('/images/')) {
    return /^\/(?:uploads|images)\/[a-zA-Z0-9._/-]+$/.test(raw);
  }
  if (raw.startsWith('/api/passport/media/')) {
    return /^\/api\/passport\/media\/[a-zA-Z0-9._-]+$/.test(raw);
  }
  return false;
}

export function isSafeExternalHttpUrl(raw: string): boolean {
  if (!raw) return false;
  try {
    const parsed = new URL(raw);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function resolveConfinedPath(baseDir: string, unsafeName: string): string | null {
  if (!unsafeName || unsafeName.includes('/') || unsafeName.includes('\\') || unsafeName.includes('..')) {
    return null;
  }
  if (!/^[a-zA-Z0-9._-]+$/.test(unsafeName)) {
    return null;
  }
  const resolvedBase = path.resolve(baseDir);
  const resolvedTarget = path.resolve(resolvedBase, unsafeName);
  if (!resolvedTarget.startsWith(resolvedBase + path.sep)) {
    return null;
  }
  return resolvedTarget;
}

const PRIVILEGED_FIELDS = new Set([
  'role',
  'roles',
  'isAdmin',
  'is_admin',
  'active',
  'sessionVersion',
  'session_version',
  'passwordHash',
  'password_hash',
  'accountId',
  'account_id',
  'authorId',
  'author_id',
  'reviewedBy',
  'reviewed_by',
  'status',
]);

/**
 * Rejects unexpected request body fields (strict allowlist) and flags privileged field tampering with 403.
 * Returns true if the request was rejected and response already sent.
 */
export function rejectUnexpectedFields(
  req: AuthenticatedRequest,
  res: Response,
  allowedFields: readonly string[],
): boolean {
  if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body)) {
    res.status(400).json({ error: 'Invalid JSON request payload.' });
    return true;
  }
  const allowed = new Set(allowedFields);
  const keys = Object.keys(req.body as Record<string, unknown>);
  const unexpected = keys.filter((k) => !allowed.has(k));
  if (unexpected.length === 0) return false;

  const privilegedAttempt = unexpected.some((k) => PRIVILEGED_FIELDS.has(k));
  logSecurityEvent({
    eventType: privilegedAttempt ? 'ROLE_OR_PRIVILEGE_TAMPER' : 'UNEXPECTED_FIELDS_REJECTED',
    actorId: req.user?.id,
    actorRole: req.user?.role,
    ipAddress: getClientIp(req),
    routePath: req.originalUrl || req.path,
    outcome: 'BLOCKED',
    detail: `Unexpected fields: ${unexpected.slice(0, 6).join(', ')}`,
  });

  if (privilegedAttempt) {
    res.status(403).json({ error: 'Modifying protected account or privilege fields is not permitted.' });
    return true;
  }
  res.status(400).json({ error: `Unexpected field(s) in request: ${unexpected.slice(0, 4).join(', ')}.` });
  return true;
}

/**
 * Inspects actual binary magic bytes of an uploaded file (JPEG, PNG, WebP) and scans header bytes
 * for disguised scripts/executables. Immediately deletes invalid files from disk.
 */
export function validateUploadedImageFile(
  filePath: string,
  req?: AuthenticatedRequest,
): { valid: true; detectedMime: 'image/jpeg' | 'image/png' | 'image/webp' } | { valid: false; error: string } {
  const unlinkSafe = () => {
    try {
      if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
    } catch {
      // ignore cleanup failure
    }
  };

  try {
    const stat = fs.statSync(filePath);
    if (!stat.isFile() || stat.size < 12 || stat.size > 5 * 1024 * 1024) {
      unlinkSafe();
      return { valid: false, error: 'Uploaded image must be between 12 bytes and 5 MB.' };
    }

    const fd = fs.openSync(filePath, 'r');
    const head = Buffer.alloc(Math.min(stat.size, 512));
    try {
      fs.readSync(fd, head, 0, head.length, 0);
    } finally {
      fs.closeSync(fd);
    }

    const isJpeg = head[0] === 0xff && head[1] === 0xd8 && head[2] === 0xff;
    const isPng =
      head[0] === 0x89 &&
      head[1] === 0x50 &&
      head[2] === 0x4e &&
      head[3] === 0x47 &&
      head[4] === 0x0d &&
      head[5] === 0x0a &&
      head[6] === 0x1a &&
      head[7] === 0x0a;
    const isWebp =
      head.subarray(0, 4).toString('ascii') === 'RIFF' &&
      head.subarray(8, 12).toString('ascii') === 'WEBP';

    if (!isJpeg && !isPng && !isWebp) {
      unlinkSafe();
      if (req) {
        logSecurityEvent({
          eventType: 'INVALID_UPLOAD_REJECTED',
          actorId: req.user?.id,
          actorRole: req.user?.role,
          ipAddress: getClientIp(req),
          routePath: req.originalUrl || req.path,
          outcome: 'BLOCKED',
          detail: 'Disguised or non-image binary magic bytes rejected',
        });
      }
      return {
        valid: false,
        error: 'Invalid image file content. Only genuine JPG, PNG, or WEBP photographs are allowed.',
      };
    }

    // Secondary guard: reject files containing obvious polyglot script/executable preambles
    const headLower = head.toString('latin1').toLowerCase();
    if (
      headLower.includes('<script') ||
      headLower.includes('<?php') ||
      headLower.includes('<!doctype html') ||
      headLower.includes('<svg')
    ) {
      unlinkSafe();
      if (req) {
        logSecurityEvent({
          eventType: 'MALICIOUS_UPLOAD_REJECTED',
          actorId: req.user?.id,
          actorRole: req.user?.role,
          ipAddress: getClientIp(req),
          routePath: req.originalUrl || req.path,
          outcome: 'BLOCKED',
          detail: 'Polyglot script marker detected in uploaded image header',
        });
      }
      return { valid: false, error: 'Uploaded file contains disallowed active content.' };
    }

    const detectedMime = isJpeg ? 'image/jpeg' : isPng ? 'image/png' : 'image/webp';
    return { valid: true, detectedMime };
  } catch {
    unlinkSafe();
    return { valid: false, error: 'Could not verify uploaded image.' };
  }
}

export function logSecurityEvent(entry: {
  eventType: string;
  actorId?: string | null;
  actorRole?: string | null;
  ipAddress?: string;
  routePath?: string;
  outcome: 'ALLOWED' | 'BLOCKED' | 'LOCKED' | 'INFO';
  detail?: string;
}): void {
  try {
    const db = getDb();
    db.prepare(
      `
      INSERT INTO security_audit_logs (
        event_type, actor_id, actor_role, ip_address, route_path, outcome, detail, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `,
    ).run(
      entry.eventType.slice(0, 64),
      entry.actorId || null,
      entry.actorRole || null,
      String(entry.ipAddress || '').slice(0, 64),
      String(entry.routePath || '').slice(0, 180),
      entry.outcome,
      String(entry.detail || '').slice(0, 240),
      new Date().toISOString(),
    );
  } catch {
    // Never fail request execution because of audit log persistence
  }
}

function getAllowedOrigins(req: Request): Set<string> {
  const allowed = new Set<string>();
  const hostHeader = String(req.headers['x-forwarded-host'] || req.headers.host || '')
    .split(',')[0]
    .trim()
    .toLowerCase();
  if (hostHeader) {
    allowed.add(`https://${hostHeader}`);
    allowed.add(`http://${hostHeader}`);
  }
  const envOrigins = String(process.env.ALLOWED_ORIGINS || '')
    .split(',')
    .map((o) => o.trim().toLowerCase())
    .filter(Boolean);
  for (const o of envOrigins) {
    allowed.add(o);
  }
  return allowed;
}

export function corsMiddleware(req: Request, res: Response, next: NextFunction): void {
  const origin = req.headers.origin;
  if (!origin) {
    next();
    return;
  }

  let normalizedOrigin = '';
  try {
    normalizedOrigin = new URL(origin).origin.toLowerCase();
  } catch {
    res.status(403).json({ error: 'Invalid request origin.' });
    return;
  }

  const allowed = getAllowedOrigins(req);
  if (!allowed.has(normalizedOrigin)) {
    logSecurityEvent({
      eventType: 'CORS_ORIGIN_BLOCKED',
      ipAddress: getClientIp(req),
      routePath: req.originalUrl || req.path,
      outcome: 'BLOCKED',
      detail: `Disallowed origin: ${normalizedOrigin}`,
    });
    res.status(403).json({ error: 'Cross-origin request rejected.' });
    return;
  }

  res.setHeader('Access-Control-Allow-Origin', origin);
  res.setHeader('Vary', 'Origin');
  res.setHeader('Access-Control-Allow-Credentials', 'true');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, X-Requested-With');

  if (req.method === 'OPTIONS') {
    res.status(204).end();
    return;
  }
  next();
}

export function securityHeadersMiddleware(req: Request, res: Response, next: NextFunction): void {
  const isProd = process.env.NODE_ENV === 'production';
  const forwardedProto = String(req.headers['x-forwarded-proto'] || '')
    .split(',')[0]
    .trim()
    .toLowerCase();
  const isHttps = Boolean(req.secure || forwardedProto === 'https');

  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  res.setHeader('X-Permitted-Cross-Domain-Policies', 'none');
  if (isHttps && isProd) {
    res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  }

  // Content Security Policy preserving Leaflet OSM tiles, React/Vite dev, and AI Studio preview iframe
  const scriptSrc = isProd ? "'self'" : "'self' 'unsafe-inline' 'unsafe-eval'";
  const csp = [
    "default-src 'self'",
    `script-src ${scriptSrc}`,
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    "font-src 'self' https://fonts.gstatic.com data:",
    "img-src 'self' data: blob: https://*.tile.openstreetmap.org https://tile.openstreetmap.org https://unpkg.com",
    "connect-src 'self' ws: wss:",
    "media-src 'self' blob:",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
  ].join('; ');
  res.setHeader('Content-Security-Policy', csp);
  next();
}

export function verifySameOrigin(req: Request, res: Response, next: NextFunction): void {
  const method = req.method.toUpperCase();
  if (method === 'GET' || method === 'HEAD' || method === 'OPTIONS') {
    next();
    return;
  }

  // Block explicit browser cross-site fetch metadata (CSRF defense-in-depth)
  const fetchSite = String(req.headers['sec-fetch-site'] || '').toLowerCase();
  if (fetchSite === 'cross-site') {
    logSecurityEvent({
      eventType: 'CSRF_CROSS_SITE_BLOCKED',
      ipAddress: getClientIp(req),
      routePath: req.originalUrl || req.path,
      outcome: 'BLOCKED',
      detail: 'Blocked cross-site state-changing request (Sec-Fetch-Site)',
    });
    res.status(403).json({ error: 'Cross-site request rejected.' });
    return;
  }

  const allowed = getAllowedOrigins(req);
  const origin = req.headers.origin;
  const referer = req.headers.referer;

  if (origin) {
    try {
      const parsedOrigin = new URL(origin).origin.toLowerCase();
      if (!allowed.has(parsedOrigin)) {
        logSecurityEvent({
          eventType: 'CSRF_ORIGIN_MISMATCH',
          ipAddress: getClientIp(req),
          routePath: req.originalUrl || req.path,
          outcome: 'BLOCKED',
          detail: `Origin mismatch: ${parsedOrigin}`,
        });
        res.status(403).json({ error: 'Cross-origin request rejected.' });
        return;
      }
    } catch {
      res.status(403).json({ error: 'Invalid request origin.' });
      return;
    }
  } else if (referer) {
    try {
      const parsedRef = new URL(referer).origin.toLowerCase();
      if (!allowed.has(parsedRef)) {
        logSecurityEvent({
          eventType: 'CSRF_REFERER_MISMATCH',
          ipAddress: getClientIp(req),
          routePath: req.originalUrl || req.path,
          outcome: 'BLOCKED',
          detail: `Referer mismatch: ${parsedRef}`,
        });
        res.status(403).json({ error: 'Cross-origin referer rejected.' });
        return;
      }
    } catch {
      res.status(403).json({ error: 'Invalid request referer.' });
      return;
    }
  }

  next();
}

export function validatePasswordStrength(password: string): { valid: boolean; reason?: string } {
  if (password.length < 8) {
    return { valid: false, reason: 'Password must be at least 8 characters long.' };
  }
  if (password.length > 128) {
    return { valid: false, reason: 'Password must not exceed 128 characters.' };
  }
  if (!/[A-Z]/.test(password)) {
    return { valid: false, reason: 'Password must include at least one uppercase letter.' };
  }
  if (!/[a-z]/.test(password)) {
    return { valid: false, reason: 'Password must include at least one lowercase letter.' };
  }
  if (!/[0-9]/.test(password)) {
    return { valid: false, reason: 'Password must include at least one number.' };
  }
  if (!/[^A-Za-z0-9]/.test(password)) {
    return { valid: false, reason: 'Password must include at least one special character.' };
  }
  return { valid: true };
}

export function parseInterestsJson(raw?: string): string[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .map((item) => String(item || '').trim())
      .filter(Boolean)
      .slice(0, 12);
  } catch {
    return [];
  }
}

export function toSafeAccount(row: AccountRow): SafeAccount {
  return {
    id: row.id,
    fullName: row.full_name,
    email: row.email,
    role: row.role,
    bioIntro: row.bio_intro || '',
    avatarUrl: row.avatar_url || '',
    homeDistrict: row.home_district || '',
    interests: parseInterestsJson(row.interests_json),
    preferredLanguage: row.preferred_language || 'en',
    profilePublic: Number(row.profile_public || 0) === 1,
    active: row.active === 1,
    createdAt: row.created_at,
  };
}

interface SessionPayload {
  sid: string;
  uid: string;
  sv: number;
  exp: number;
}

function hashSessionId(sid: string): string {
  return crypto.createHash('sha256').update(sid).digest('hex');
}

function signSessionToken(payload: SessionPayload): string {
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto.createHmac('sha256', getSessionSecret()).update(encoded).digest('base64url');
  return `${encoded}.${sig}`;
}

export function verifySessionToken(token: string): SessionPayload | null {
  if (!token || !token.includes('.')) return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  if (!encoded || !sig) return null;
  const expected = crypto.createHmac('sha256', getSessionSecret()).update(encoded).digest('base64url');
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    const parsed = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as SessionPayload;
    if (!parsed.sid || !parsed.uid || !parsed.exp || parsed.exp < Date.now()) return null;
    return parsed;
  } catch {
    return null;
  }
}

function isHttpsRequest(res: Response): boolean {
  const req = res.req;
  if (!req) return process.env.NODE_ENV === 'production';
  const forwardedProto = String(req.headers['x-forwarded-proto'] || '')
    .split(',')[0]
    .trim()
    .toLowerCase();
  return Boolean(req.secure || forwardedProto === 'https' || process.env.NODE_ENV === 'production');
}

/**
 * Rotates & issues a brand-new server-backed session in SQLite user_sessions (prevents session fixation
 * and supports instant per-session revocation on logout).
 */
export function setSessionCookie(
  res: Response,
  account: { id: string; role: AccountRole; session_version: number },
): void {
  const db = getDb();
  const sid = crypto.randomBytes(32).toString('base64url');
  const sidHash = hashSessionId(sid);
  const exp = Date.now() + SESSION_TTL_MS;
  const userAgent = String(res.req?.headers['user-agent'] || '').slice(0, 200);
  const nowIso = new Date().toISOString();

  // Opportunistically purge expired sessions for this account
  db.prepare('DELETE FROM user_sessions WHERE account_id = ? AND expires_at < ?').run(account.id, Date.now());
  db.prepare(
    `
    INSERT INTO user_sessions (id, account_id, expires_at, revoked, user_agent, created_at)
    VALUES (?, ?, ?, 0, ?, ?)
  `,
  ).run(sidHash, account.id, exp, userAgent, nowIso);

  const token = signSessionToken({
    sid,
    uid: account.id,
    sv: account.session_version,
    exp,
  });

  const secure = isHttpsRequest(res);
  res.cookie(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: secure ? 'none' : 'lax',
    secure,
    path: '/',
    maxAge: SESSION_TTL_MS,
    ...(secure ? { partitioned: true } : {}),
  } as CookieOptions);
}

export function clearSessionCookie(res: Response): void {
  const secure = isHttpsRequest(res);
  res.clearCookie(SESSION_COOKIE_NAME, {
    httpOnly: true,
    sameSite: secure ? 'none' : 'lax',
    secure,
    path: '/',
    ...(secure ? { partitioned: true } : {}),
  } as CookieOptions);
}

/**
 * Revokes ONLY the active browser session on logout (per confirmed architecture decision).
 */
export function revokeCurrentSession(req: AuthenticatedRequest, res: Response): void {
  const token = req.cookies?.[SESSION_COOKIE_NAME];
  const sid = req.sessionId || (token ? verifySessionToken(token)?.sid : undefined);
  if (sid) {
    try {
      const db = getDb();
      db.prepare('UPDATE user_sessions SET revoked = 1 WHERE id = ?').run(hashSessionId(sid));
    } catch {
      // still clear cookie
    }
  }
  clearSessionCookie(res);
}

/**
 * Revokes ALL sessions for an account (used on password reset, password change, or admin deactivation).
 */
export function revokeAllUserSessions(accountId: string): void {
  const db = getDb();
  db.prepare('UPDATE user_sessions SET revoked = 1 WHERE account_id = ?').run(accountId);
}

export function attachUser(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
  const token = req.cookies?.[SESSION_COOKIE_NAME];
  if (!token) {
    next();
    return;
  }
  const payload = verifySessionToken(token);
  if (!payload) {
    clearSessionCookie(res);
    next();
    return;
  }

  const db = getDb();
  const sessionRow = db
    .prepare('SELECT id, account_id, expires_at, revoked FROM user_sessions WHERE id = ?')
    .get(hashSessionId(payload.sid)) as
    | { id: string; account_id: string; expires_at: number; revoked: number }
    | undefined;

  if (
    !sessionRow ||
    sessionRow.revoked === 1 ||
    sessionRow.account_id !== payload.uid ||
    sessionRow.expires_at < Date.now()
  ) {
    clearSessionCookie(res);
    next();
    return;
  }

  // Always load authoritative role & active state from SQLite (never trust client or token role)
  const row = db.prepare('SELECT * FROM accounts WHERE id = ?').get(payload.uid) as AccountRow | undefined;
  if (!row || row.active !== 1 || row.session_version !== payload.sv) {
    clearSessionCookie(res);
    next();
    return;
  }

  req.user = toSafeAccount(row);
  req.sessionVersion = row.session_version;
  req.sessionId = payload.sid;
  next();
}

export function requireAuth(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
  if (!req.user) {
    res.status(401).json({ error: 'Authentication required. Please sign in.' });
    return;
  }
  next();
}

export function requireRole(...roles: AccountRole[]) {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({ error: 'Authentication required. Please sign in.' });
      return;
    }
    if (!roles.includes(req.user.role)) {
      logSecurityEvent({
        eventType: 'UNAUTHORIZED_ROLE_ACCESS',
        actorId: req.user.id,
        actorRole: req.user.role,
        ipAddress: getClientIp(req),
        routePath: req.originalUrl || req.path,
        outcome: 'BLOCKED',
        detail: `Required role(s): ${roles.join(',')}`,
      });
      res.status(403).json({ error: 'You do not have permission to access this resource.' });
      return;
    }
    next();
  };
}

export function checkRateLimit(
  bucketKey: string,
  maxAttempts: number,
  windowMs: number,
  lockoutMs: number,
): { allowed: boolean; retryAfterSec?: number } {
  const db = getDb();
  const now = Date.now();
  const existing = db.prepare('SELECT * FROM rate_limits WHERE bucket_key = ?').get(bucketKey) as
    | { bucket_key: string; attempts: number; window_expires_at: number; locked_until: number | null }
    | undefined;

  if (existing?.locked_until && existing.locked_until > now) {
    return { allowed: false, retryAfterSec: Math.ceil((existing.locked_until - now) / 1000) };
  }

  if (!existing || existing.window_expires_at < now) {
    db.prepare(`
      INSERT INTO rate_limits (bucket_key, attempts, window_expires_at, locked_until)
      VALUES (?, 1, ?, NULL)
      ON CONFLICT(bucket_key) DO UPDATE SET attempts = 1, window_expires_at = excluded.window_expires_at, locked_until = NULL
    `).run(bucketKey, now + windowMs);
    return { allowed: true };
  }

  const nextAttempts = existing.attempts + 1;
  if (nextAttempts > maxAttempts) {
    const lockedUntil = now + lockoutMs;
    db.prepare('UPDATE rate_limits SET attempts = ?, locked_until = ? WHERE bucket_key = ?').run(
      nextAttempts,
      lockedUntil,
      bucketKey,
    );
    return { allowed: false, retryAfterSec: Math.ceil(lockoutMs / 1000) };
  }

  db.prepare('UPDATE rate_limits SET attempts = ? WHERE bucket_key = ?').run(nextAttempts, bucketKey);
  return { allowed: true };
}

export function clearRateLimit(bucketKey: string): void {
  const db = getDb();
  db.prepare('DELETE FROM rate_limits WHERE bucket_key = ?').run(bucketKey);
}

export function createRateLimitMiddleware(options: {
  prefix: string;
  maxAttempts: number;
  windowMs: number;
  lockoutMs: number;
  keyByUser?: boolean;
  message?: string;
}) {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
    const identity =
      options.keyByUser && req.user?.id ? `u:${req.user.id}` : `ip:${getClientIp(req)}`;
    const rate = checkRateLimit(
      `${options.prefix}:${identity}`,
      options.maxAttempts,
      options.windowMs,
      options.lockoutMs,
    );
    if (!rate.allowed) {
      logSecurityEvent({
        eventType: 'RATE_LIMIT_TRIGGERED',
        actorId: req.user?.id,
        actorRole: req.user?.role,
        ipAddress: getClientIp(req),
        routePath: req.originalUrl || req.path,
        outcome: 'LOCKED',
        detail: `Bucket ${options.prefix} exceeded`,
      });
      if (rate.retryAfterSec) {
        res.setHeader('Retry-After', String(rate.retryAfterSec));
      }
      res.status(429).json({
        error:
          options.message ||
          `Too many requests. Please wait ${Math.max(1, Math.ceil((rate.retryAfterSec || 60) / 60))} minute(s) before trying again.`,
      });
      return;
    }
    next();
  };
}

import crypto from 'node:crypto';
import express from 'express';
import { getDb } from '../db.ts';
import {
  type AccountRole,
  type AccountRow,
  type AuthenticatedRequest,
  type LanguageCode,
  checkRateLimit,
  clearRateLimit,
  clearSessionCookie,
  createRateLimitMiddleware,
  getClientIp,
  hashSecret,
  isValidEmail,
  logSecurityEvent,
  needsPasswordRehash,
  normalizeEmail,
  normalizeSecurityAnswer,
  rejectUnexpectedFields,
  revokeAllUserSessions,
  revokeCurrentSession,
  setSessionCookie,
  toSafeAccount,
  validatePasswordStrength,
  verifySecret,
} from '../security.ts';

export const SECURITY_QUESTIONS = [
  'What was the name of your first school?',
  'What is the name of your hometown?',
  'What was your childhood nickname?',
  'What is the name of your favorite Karnataka monument or town?',
  'What was the first book you remember reading?',
];

export const authRouter = express.Router();

const registerRateLimit = createRateLimitMiddleware({
  prefix: 'register',
  maxAttempts: 10,
  windowMs: 15 * 60 * 1000,
  lockoutMs: 15 * 60 * 1000,
  message: 'Too many registration attempts from this network. Please wait before trying again.',
});

const recoveryResetRateLimit = createRateLimitMiddleware({
  prefix: 'rec-reset',
  maxAttempts: 8,
  windowMs: 15 * 60 * 1000,
  lockoutMs: 15 * 60 * 1000,
  message: 'Too many password reset attempts. Please try again later.',
});

const REGISTER_ALLOWED_FIELDS = [
  'fullName',
  'email',
  'password',
  'confirmPassword',
  'securityQuestion',
  'securityAnswer',
  'bioIntro',
  'preferredLanguage',
] as const;

function deterministicFallbackQuestion(email: string): string {
  const digest = crypto.createHash('sha256').update(email).digest();
  return SECURITY_QUESTIONS[digest[0] % SECURITY_QUESTIONS.length];
}

authRouter.get('/security-questions', (_req, res) => {
  res.json({ questions: SECURITY_QUESTIONS });
});

authRouter.get('/setup-status', (_req, res) => {
  const db = getDb();
  const row = db.prepare("SELECT COUNT(*) AS count FROM accounts WHERE role = 'ADMIN'").get() as { count: number };
  res.json({ needsInitialAdmin: row.count === 0 });
});

authRouter.get('/me', (req: AuthenticatedRequest, res) => {
  if (!req.user) {
    res.json({ authenticated: false, user: null });
    return;
  }
  res.json({ authenticated: true, user: req.user });
});

function handleCreateAccount(
  body: Record<string, unknown>,
  enforcedRole: AccountRole,
  requireBio: boolean,
): { ok: true; accountRow: AccountRow } | { ok: false; status: number; error: string } {
  const fullName = String(body.fullName || '').trim();
  const email = normalizeEmail(String(body.email || ''));
  const password = String(body.password || '');
  const confirmPassword = String(body.confirmPassword || '');
  const securityQuestion = String(body.securityQuestion || '').trim();
  const securityAnswer = String(body.securityAnswer || '');
  const bioIntro = String(body.bioIntro || '').trim().slice(0, 600);
  const langRaw = String(body.preferredLanguage || 'en').trim().toLowerCase();
  const preferredLanguage: LanguageCode = langRaw === 'kn' || langRaw === 'hi' ? langRaw : 'en';

  if (fullName.length < 2 || fullName.length > 80) {
    return { ok: false, status: 400, error: 'Please enter your full name (2 to 80 characters).' };
  }
  if (!isValidEmail(email) || email.length > 160) {
    return { ok: false, status: 400, error: 'Please provide a valid email address.' };
  }
  if (password !== confirmPassword) {
    return { ok: false, status: 400, error: 'Password and confirm password do not match.' };
  }
  const strength = validatePasswordStrength(password);
  if (!strength.valid) {
    return { ok: false, status: 400, error: strength.reason || 'Password does not meet security criteria.' };
  }
  if (requireBio && bioIntro.length < 15) {
    return {
      ok: false,
      status: 400,
      error: 'Please provide a short professional introduction (at least 15 characters).',
    };
  }
  if (securityQuestion.length < 5 || securityQuestion.length > 200) {
    return { ok: false, status: 400, error: 'Please select or enter a valid security question.' };
  }
  const normalizedAns = normalizeSecurityAnswer(securityAnswer);
  if (normalizedAns.length < 2 || normalizedAns.length > 160) {
    return { ok: false, status: 400, error: 'Please provide a valid security answer (at least 2 characters).' };
  }

  const db = getDb();
  const existing = db.prepare('SELECT id FROM accounts WHERE email = ?').get(email);
  if (existing) {
    return { ok: false, status: 409, error: 'An account with this email address already exists.' };
  }

  const now = new Date().toISOString();
  const id = crypto.randomUUID();
  const passwordHash = hashSecret(password);
  const answerHash = hashSecret(normalizedAns);

  db.prepare(`
    INSERT INTO accounts (id, full_name, email, password_hash, role, bio_intro, preferred_language, profile_public, active, session_version, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, 0, 1, 1, ?, ?)
  `).run(id, fullName, email, passwordHash, enforcedRole, bioIntro, preferredLanguage, now, now);

  db.prepare(`
    INSERT INTO security_credentials (account_id, question, answer_hash, failed_attempts, locked_until)
    VALUES (?, ?, ?, 0, NULL)
  `).run(id, securityQuestion, answerHash);

  const created = db.prepare('SELECT * FROM accounts WHERE id = ?').get(id) as unknown as AccountRow;
  return { ok: true, accountRow: created };
}

authRouter.post('/setup-admin', registerRateLimit, (req: AuthenticatedRequest, res) => {
  if (rejectUnexpectedFields(req, res, REGISTER_ALLOWED_FIELDS)) return;
  const db = getDb();
  const adminCount = (db.prepare("SELECT COUNT(*) AS count FROM accounts WHERE role = 'ADMIN'").get() as { count: number })
    .count;
  if (adminCount > 0) {
    res.status(403).json({
      error: 'Initial admin setup is locked because an administrator already exists. Subsequent admins must be created by an authenticated admin.',
    });
    return;
  }

  const result = handleCreateAccount(req.body || {}, 'ADMIN', false);
  if (!result.ok) {
    res.status(result.status).json({ error: result.error });
    return;
  }

  setSessionCookie(res, result.accountRow);
  logSecurityEvent({
    eventType: 'INITIAL_ADMIN_CREATED',
    actorId: result.accountRow.id,
    actorRole: 'ADMIN',
    ipAddress: getClientIp(req),
    routePath: req.originalUrl,
    outcome: 'ALLOWED',
    detail: 'Initial administrator account bootstrapped',
  });
  res.status(201).json({
    message: 'Initial administrator account created successfully.',
    user: toSafeAccount(result.accountRow),
  });
});

authRouter.post('/register/user', registerRateLimit, (req: AuthenticatedRequest, res) => {
  if (rejectUnexpectedFields(req, res, REGISTER_ALLOWED_FIELDS)) return;
  const result = handleCreateAccount(req.body || {}, 'USER', false);
  if (!result.ok) {
    res.status(result.status).json({ error: result.error });
    return;
  }
  setSessionCookie(res, result.accountRow);
  res.status(201).json({
    message: 'User account registered successfully.',
    user: toSafeAccount(result.accountRow),
  });
});

authRouter.post('/register/journalist', registerRateLimit, (req: AuthenticatedRequest, res) => {
  if (rejectUnexpectedFields(req, res, REGISTER_ALLOWED_FIELDS)) return;
  const result = handleCreateAccount(req.body || {}, 'JOURNALIST', true);
  if (!result.ok) {
    res.status(result.status).json({ error: result.error });
    return;
  }
  setSessionCookie(res, result.accountRow);
  res.status(201).json({
    message: 'Journalist account registered successfully.',
    user: toSafeAccount(result.accountRow),
  });
});

authRouter.post('/login', (req: AuthenticatedRequest, res) => {
  if (rejectUnexpectedFields(req, res, ['email', 'password', 'expectedRole'])) return;
  const body = req.body || {};
  const email = normalizeEmail(String(body.email || ''));
  const password = String(body.password || '');
  const expectedRole = body.expectedRole ? String(body.expectedRole).toUpperCase() : null;

  const ip = getClientIp(req);
  const ipRate = checkRateLimit(`login-ip:${ip}`, 25, 10 * 60 * 1000, 10 * 60 * 1000);
  if (!ipRate.allowed) {
    logSecurityEvent({
      eventType: 'LOGIN_IP_RATE_LIMITED',
      ipAddress: ip,
      routePath: req.originalUrl,
      outcome: 'LOCKED',
      detail: 'IP login threshold exceeded',
    });
    res.setHeader('Retry-After', String(ipRate.retryAfterSec || 600));
    res.status(429).json({
      error: `Too many login attempts. Please wait ${Math.ceil((ipRate.retryAfterSec || 60) / 60)} minute(s) before trying again.`,
    });
    return;
  }

  const rate = checkRateLimit(`login:${ip}:${email}`, 8, 10 * 60 * 1000, 10 * 60 * 1000);
  if (!rate.allowed) {
    logSecurityEvent({
      eventType: 'LOGIN_ACCOUNT_RATE_LIMITED',
      ipAddress: ip,
      routePath: req.originalUrl,
      outcome: 'LOCKED',
      detail: 'Repeated failed login attempts locked bucket',
    });
    res.setHeader('Retry-After', String(rate.retryAfterSec || 600));
    res.status(429).json({
      error: `Too many login attempts. Please wait ${Math.ceil((rate.retryAfterSec || 60) / 60)} minute(s) before trying again.`,
    });
    return;
  }

  if (!isValidEmail(email) || !password) {
    res.status(400).json({ error: 'Please enter both a valid email address and password.' });
    return;
  }

  const db = getDb();
  const row = db.prepare('SELECT * FROM accounts WHERE email = ?').get(email) as AccountRow | undefined;

  if (!row || !verifySecret(password, row.password_hash)) {
    logSecurityEvent({
      eventType: 'AUTH_LOGIN_FAILED',
      actorId: row?.id || null,
      ipAddress: ip,
      routePath: req.originalUrl,
      outcome: 'BLOCKED',
      detail: 'Invalid credentials submitted',
    });
    res.status(401).json({ error: 'Invalid email address or password.' });
    return;
  }

  if (row.active !== 1) {
    res.status(403).json({ error: 'This account is currently inactive. Please contact an administrator.' });
    return;
  }

  if (expectedRole && ['USER', 'JOURNALIST', 'ADMIN'].includes(expectedRole) && row.role !== expectedRole) {
    // Do not disclose the account's actual role on portal mismatch
    res.status(403).json({
      error: 'This account is not authorised for the selected sign-in portal.',
    });
    return;
  }

  // Transparently upgrade older bcrypt cost-10 hashes to cost-12 upon verified login
  if (needsPasswordRehash(row.password_hash)) {
    const upgradedHash = hashSecret(password);
    db.prepare('UPDATE accounts SET password_hash = ?, updated_at = ? WHERE id = ?').run(
      upgradedHash,
      new Date().toISOString(),
      row.id,
    );
  }

  // Prevent session fixation by revoking any previous cookie session before issuing a fresh session
  if (req.sessionId) {
    revokeCurrentSession(req, res);
  }

  clearRateLimit(`login:${ip}:${email}`);
  setSessionCookie(res, row);
  logSecurityEvent({
    eventType: 'AUTH_LOGIN_SUCCESS',
    actorId: row.id,
    actorRole: row.role,
    ipAddress: ip,
    routePath: req.originalUrl,
    outcome: 'ALLOWED',
    detail: 'Authenticated session issued',
  });
  res.json({
    message: 'Signed in successfully.',
    user: toSafeAccount(row),
  });
});

authRouter.post('/logout', (req: AuthenticatedRequest, res) => {
  const actorId = req.user?.id || null;
  const actorRole = req.user?.role || null;
  revokeCurrentSession(req, res);
  if (actorId) {
    logSecurityEvent({
      eventType: 'AUTH_LOGOUT',
      actorId,
      actorRole,
      ipAddress: getClientIp(req),
      routePath: req.originalUrl,
      outcome: 'ALLOWED',
      detail: 'Active session revoked server-side',
    });
  }
  res.json({ ok: true });
});

// Request Security Question without leaking email existence
authRouter.post('/recovery/question', (req: AuthenticatedRequest, res) => {
  if (rejectUnexpectedFields(req, res, ['email'])) return;
  const email = normalizeEmail(String(req.body?.email || ''));
  const ip = getClientIp(req);
  const rate = checkRateLimit(`rec-q:${ip}`, 15, 15 * 60 * 1000, 15 * 60 * 1000);
  if (!rate.allowed) {
    res.status(429).json({
      error: `Too many recovery requests. Please wait ${Math.ceil((rate.retryAfterSec || 60) / 60)} minute(s).`,
    });
    return;
  }

  if (!isValidEmail(email)) {
    res.status(400).json({ error: 'Please enter a valid email address.' });
    return;
  }

  const db = getDb();
  const cred = db
    .prepare(
      `SELECT sc.question, a.active
       FROM accounts a
       JOIN security_credentials sc ON sc.account_id = a.id
       WHERE a.email = ?`,
    )
    .get(email) as { question: string; active: number } | undefined;

  const question = cred && cred.active === 1 ? cred.question : deterministicFallbackQuestion(email);
  res.json({
    ok: true,
    question,
    notice: 'If an active account is associated with this email, answer the security question below to proceed.',
  });
});

// Verify Security Answer with rate limiting & lockout
authRouter.post('/recovery/verify', (req: AuthenticatedRequest, res) => {
  if (rejectUnexpectedFields(req, res, ['email', 'answer'])) return;
  const email = normalizeEmail(String(req.body?.email || ''));
  const answer = normalizeSecurityAnswer(String(req.body?.answer || ''));
  const ip = getClientIp(req);

  const ipRate = checkRateLimit(`rec-v-ip:${ip}`, 12, 15 * 60 * 1000, 15 * 60 * 1000);
  if (!ipRate.allowed) {
    res.status(429).json({
      error: `Too many incorrect verification attempts. Locked for ${Math.ceil((ipRate.retryAfterSec || 60) / 60)} minute(s).`,
    });
    return;
  }

  const bucketRate = checkRateLimit(`rec-v:${email}`, 5, 15 * 60 * 1000, 15 * 60 * 1000);
  if (!bucketRate.allowed) {
    res.status(429).json({
      error: `Verification temporarily locked due to repeated incorrect answers. Try again in ${Math.ceil((bucketRate.retryAfterSec || 60) / 60)} minute(s).`,
    });
    return;
  }

  if (!isValidEmail(email) || answer.length < 2) {
    res.status(400).json({ error: 'Please enter your email address and security answer.' });
    return;
  }

  const db = getDb();
  const record = db
    .prepare(
      `SELECT a.id AS account_id, a.active, sc.answer_hash, sc.failed_attempts, sc.locked_until
       FROM accounts a
       JOIN security_credentials sc ON sc.account_id = a.id
       WHERE a.email = ?`,
    )
    .get(email) as
    | { account_id: string; active: number; answer_hash: string; failed_attempts: number; locked_until: number | null }
    | undefined;

  const now = Date.now();
  if (record?.locked_until && record.locked_until > now) {
    const mins = Math.ceil((record.locked_until - now) / 60000);
    res.status(429).json({
      error: `Verification temporarily locked due to repeated incorrect answers. Try again in ${mins} minute(s).`,
    });
    return;
  }

  if (!record || record.active !== 1 || !verifySecret(answer, record.answer_hash)) {
    if (record) {
      const nextFails = record.failed_attempts + 1;
      const lockedUntil = nextFails >= 5 ? now + 15 * 60 * 1000 : null;
      db.prepare('UPDATE security_credentials SET failed_attempts = ?, locked_until = ? WHERE account_id = ?').run(
        nextFails,
        lockedUntil,
        record.account_id,
      );
    }
    logSecurityEvent({
      eventType: 'RECOVERY_VERIFY_FAILED',
      actorId: record?.account_id || null,
      ipAddress: ip,
      routePath: req.originalUrl,
      outcome: 'BLOCKED',
      detail: 'Security answer verification failed',
    });
    res.status(401).json({ error: 'Verification failed. Please check your security answer and try again.' });
    return;
  }

  db.prepare('UPDATE security_credentials SET failed_attempts = 0, locked_until = NULL WHERE account_id = ?').run(
    record.account_id,
  );
  clearRateLimit(`rec-v:${email}`);
  clearRateLimit(`rec-v-ip:${ip}`);

  const rawResetToken = crypto.randomBytes(32).toString('hex');
  const tokenHash = crypto.createHash('sha256').update(rawResetToken).digest('hex');
  const expiresAt = now + 15 * 60 * 1000;

  db.prepare('INSERT INTO password_reset_tokens (token_hash, account_id, expires_at, used) VALUES (?, ?, ?, 0)').run(
    tokenHash,
    record.account_id,
    expiresAt,
  );

  res.json({
    ok: true,
    resetToken: rawResetToken,
    message: 'Security answer verified. You may now set a new password.',
  });
});

// Reset password and invalidate ALL existing sessions for that account
authRouter.post('/recovery/reset', recoveryResetRateLimit, (req: AuthenticatedRequest, res) => {
  if (rejectUnexpectedFields(req, res, ['resetToken', 'newPassword', 'confirmPassword'])) return;
  const resetToken = String(req.body?.resetToken || '');
  const newPassword = String(req.body?.newPassword || '');
  const confirmPassword = String(req.body?.confirmPassword || '');

  if (!resetToken) {
    res.status(400).json({ error: 'Password reset session has expired. Please start recovery again.' });
    return;
  }
  if (newPassword !== confirmPassword) {
    res.status(400).json({ error: 'New password and confirm password do not match.' });
    return;
  }
  const strength = validatePasswordStrength(newPassword);
  if (!strength.valid) {
    res.status(400).json({ error: strength.reason || 'Password does not meet security strength criteria.' });
    return;
  }

  const tokenHash = crypto.createHash('sha256').update(resetToken).digest('hex');
  const db = getDb();
  const row = db
    .prepare('SELECT * FROM password_reset_tokens WHERE token_hash = ?')
    .get(tokenHash) as { token_hash: string; account_id: string; expires_at: number; used: number } | undefined;

  if (!row || row.used === 1 || row.expires_at < Date.now()) {
    res.status(400).json({ error: 'This password reset token is invalid or has expired.' });
    return;
  }

  const newHash = hashSecret(newPassword);
  const nowIso = new Date().toISOString();

  db.prepare('UPDATE accounts SET password_hash = ?, session_version = session_version + 1, updated_at = ? WHERE id = ?').run(
    newHash,
    nowIso,
    row.account_id,
  );
  db.prepare('UPDATE password_reset_tokens SET used = 1 WHERE account_id = ?').run(row.account_id);
  revokeAllUserSessions(row.account_id);

  clearSessionCookie(res);
  logSecurityEvent({
    eventType: 'PASSWORD_RESET_COMPLETED',
    actorId: row.account_id,
    ipAddress: getClientIp(req),
    routePath: req.originalUrl,
    outcome: 'ALLOWED',
    detail: 'Password reset; all sessions invalidated',
  });
  res.json({
    ok: true,
    message: 'Password reset successfully. All previous sessions have been invalidated. Please sign in with your new password.',
  });
});

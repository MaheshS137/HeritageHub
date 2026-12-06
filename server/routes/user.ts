import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import multer from 'multer';
import { getDb } from '../db.ts';
import {
  type AccountRow,
  type AuthenticatedRequest,
  type LanguageCode,
  createRateLimitMiddleware,
  getClientIp,
  hashSecret,
  isSafeLocalMediaUrl,
  logSecurityEvent,
  rejectUnexpectedFields,
  requireAuth,
  revokeAllUserSessions,
  setSessionCookie,
  toSafeAccount,
  validatePasswordStrength,
  validateUploadedImageFile,
  verifySecret,
} from '../security.ts';

const uploadsDir = path.resolve(process.cwd(), 'public/uploads');
fs.mkdirSync(uploadsDir, { recursive: true });

const avatarStorage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadsDir),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase() || '.jpg';
    const safeExt = ['.jpg', '.jpeg', '.png', '.webp'].includes(ext) ? ext : '.jpg';
    cb(null, `avatar-${Date.now()}-${crypto.randomBytes(6).toString('hex')}${safeExt}`);
  },
});

const uploadAvatar = multer({
  storage: avatarStorage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => cb(null, /^image\/(jpeg|png|webp|jpg)$/i.test(file.mimetype)),
});

const avatarUploadLimit = createRateLimitMiddleware({
  prefix: 'upload-avatar',
  maxAttempts: 15,
  windowMs: 15 * 60 * 1000,
  lockoutMs: 15 * 60 * 1000,
  keyByUser: true,
});

const passwordChangeLimit = createRateLimitMiddleware({
  prefix: 'change-pw',
  maxAttempts: 6,
  windowMs: 15 * 60 * 1000,
  lockoutMs: 15 * 60 * 1000,
  keyByUser: true,
});

export const userRouter = express.Router();

userRouter.use(requireAuth);

userRouter.get('/dashboard', (req: AuthenticatedRequest, res) => {
  const db = getDb();
  const uid = req.user!.id;

  const favoriteMonuments = db
    .prepare('SELECT monument_id, monument_name, district_id, district_name, image_url, created_at FROM user_favorite_monuments WHERE account_id = ? ORDER BY created_at DESC')
    .all(uid);

  const favoriteDistricts = db
    .prepare('SELECT district_id, district_name, region, image_url, created_at FROM user_favorite_districts WHERE account_id = ? ORDER BY created_at DESC')
    .all(uid);

  const recentViews = db
    .prepare('SELECT id, item_type, item_id, item_title, district_id, image_url, route_path, viewed_at FROM user_recent_views WHERE account_id = ? ORDER BY viewed_at DESC LIMIT 12')
    .all(uid);

  res.json({
    user: req.user,
    favoriteMonuments,
    favoriteDistricts,
    recentViews,
  });
});

userRouter.post('/avatar', avatarUploadLimit, uploadAvatar.single('image'), (req: AuthenticatedRequest, res) => {
  if (!req.file) {
    res.status(400).json({ error: 'Please choose a valid JPG, PNG, or WEBP photograph (max 5 MB).' });
    return;
  }

  const check = validateUploadedImageFile(req.file.path, req);
  if (!check.valid) {
    res.status(400).json({ error: check.error });
    return;
  }

  const url = `/uploads/${req.file.filename}`;
  const db = getDb();
  const now = new Date().toISOString();
  db.prepare('UPDATE accounts SET avatar_url = ?, updated_at = ? WHERE id = ?').run(url, now, req.user!.id);
  db.prepare('UPDATE community_posts SET author_avatar = ? WHERE author_id = ?').run(url, req.user!.id);
  db.prepare('UPDATE community_comments SET author_avatar = ? WHERE account_id = ?').run(url, req.user!.id);
  const updated = db.prepare('SELECT * FROM accounts WHERE id = ?').get(req.user!.id) as unknown as AccountRow;
  res.status(201).json({ url, user: toSafeAccount(updated) });
});

userRouter.patch('/profile', (req: AuthenticatedRequest, res) => {
  if (
    rejectUnexpectedFields(req, res, [
      'fullName',
      'bioIntro',
      'homeDistrict',
      'avatarUrl',
      'interests',
      'preferredLanguage',
      'profilePublic',
    ])
  ) {
    return;
  }

  const fullName = String(req.body?.fullName ?? req.user!.fullName).trim();
  const bioIntro = String(req.body?.bioIntro ?? req.user!.bioIntro).trim().slice(0, 600);
  const homeDistrict = String(req.body?.homeDistrict ?? req.user!.homeDistrict ?? '').trim().slice(0, 80);
  const avatarUrlRaw = String(req.body?.avatarUrl ?? req.user!.avatarUrl ?? '').trim();
  const langRaw = String(req.body?.preferredLanguage || req.user!.preferredLanguage).trim().toLowerCase();
  const preferredLanguage: LanguageCode = langRaw === 'kn' || langRaw === 'hi' ? langRaw : 'en';
  const profilePublic =
    req.body?.profilePublic !== undefined ? Boolean(req.body.profilePublic) : req.user!.profilePublic;

  if (fullName.length < 2 || fullName.length > 80) {
    res.status(400).json({ error: 'Full name must be between 2 and 80 characters.' });
    return;
  }
  if (!isSafeLocalMediaUrl(avatarUrlRaw)) {
    res.status(400).json({ error: 'Invalid avatar image path.' });
    return;
  }

  let interests = req.user!.interests || [];
  if (Array.isArray(req.body?.interests)) {
    interests = (req.body.interests as unknown[])
      .map((item) => String(item || '').trim().slice(0, 60))
      .filter(Boolean)
      .slice(0, 12);
  }

  const db = getDb();
  const now = new Date().toISOString();
  db.prepare(
    'UPDATE accounts SET full_name = ?, bio_intro = ?, home_district = ?, avatar_url = ?, interests_json = ?, preferred_language = ?, profile_public = ?, updated_at = ? WHERE id = ?',
  ).run(
    fullName,
    bioIntro,
    homeDistrict,
    avatarUrlRaw,
    JSON.stringify(interests),
    preferredLanguage,
    profilePublic ? 1 : 0,
    now,
    req.user!.id,
  );

  // Keep denormalized community author display info synchronized
  db.prepare('UPDATE community_posts SET author_name = ?, author_avatar = ?, author_district = ?, author_bio = ? WHERE author_id = ?').run(
    fullName,
    avatarUrlRaw,
    homeDistrict,
    bioIntro,
    req.user!.id,
  );
  db.prepare('UPDATE community_comments SET author_name = ?, author_avatar = ? WHERE account_id = ?').run(
    fullName,
    avatarUrlRaw,
    req.user!.id,
  );

  const updated = db.prepare('SELECT * FROM accounts WHERE id = ?').get(req.user!.id) as unknown as AccountRow;
  res.json({ message: 'Profile updated successfully.', user: toSafeAccount(updated) });
});

userRouter.patch('/language', (req: AuthenticatedRequest, res) => {
  if (rejectUnexpectedFields(req, res, ['language'])) return;
  const langRaw = String(req.body?.language || '').trim().toLowerCase();
  if (!['en', 'kn', 'hi'].includes(langRaw)) {
    res.status(400).json({ error: 'Unsupported language code. Use en, kn, or hi.' });
    return;
  }
  const db = getDb();
  db.prepare('UPDATE accounts SET preferred_language = ?, updated_at = ? WHERE id = ?').run(
    langRaw,
    new Date().toISOString(),
    req.user!.id,
  );
  res.json({ ok: true, preferredLanguage: langRaw });
});

userRouter.post('/change-password', passwordChangeLimit, (req: AuthenticatedRequest, res) => {
  if (rejectUnexpectedFields(req, res, ['currentPassword', 'newPassword', 'confirmPassword'])) return;
  const currentPassword = String(req.body?.currentPassword || '');
  const newPassword = String(req.body?.newPassword || '');
  const confirmPassword = String(req.body?.confirmPassword || '');

  if (!currentPassword || !newPassword) {
    res.status(400).json({ error: 'Please fill in all password fields.' });
    return;
  }
  if (newPassword !== confirmPassword) {
    res.status(400).json({ error: 'New password and confirm password do not match.' });
    return;
  }
  const strength = validatePasswordStrength(newPassword);
  if (!strength.valid) {
    res.status(400).json({ error: strength.reason || 'Password does not meet security requirements.' });
    return;
  }

  const db = getDb();
  const row = db.prepare('SELECT * FROM accounts WHERE id = ?').get(req.user!.id) as unknown as AccountRow;
  if (!verifySecret(currentPassword, row.password_hash)) {
    logSecurityEvent({
      eventType: 'PASSWORD_CHANGE_FAILED',
      actorId: req.user!.id,
      actorRole: req.user!.role,
      ipAddress: getClientIp(req),
      routePath: req.originalUrl,
      outcome: 'BLOCKED',
      detail: 'Incorrect current password',
    });
    res.status(401).json({ error: 'Current password is incorrect.' });
    return;
  }

  const newHash = hashSecret(newPassword);
  const now = new Date().toISOString();
  db.prepare('UPDATE accounts SET password_hash = ?, session_version = session_version + 1, updated_at = ? WHERE id = ?').run(
    newHash,
    now,
    row.id,
  );
  revokeAllUserSessions(row.id);

  const updated = db.prepare('SELECT * FROM accounts WHERE id = ?').get(row.id) as unknown as AccountRow;
  setSessionCookie(res, updated);
  logSecurityEvent({
    eventType: 'PASSWORD_CHANGED',
    actorId: row.id,
    actorRole: row.role,
    ipAddress: getClientIp(req),
    routePath: req.originalUrl,
    outcome: 'ALLOWED',
    detail: 'Password changed and prior sessions revoked',
  });
  res.json({ ok: true, message: 'Password updated and previous sessions invalidated.' });
});

userRouter.post('/favorites/monuments', (req: AuthenticatedRequest, res) => {
  if (rejectUnexpectedFields(req, res, ['monumentId', 'monumentName', 'districtId', 'districtName', 'imageUrl'])) {
    return;
  }
  const monumentId = String(req.body?.monumentId || '').trim().slice(0, 120);
  const monumentName = String(req.body?.monumentName || '').trim().slice(0, 160);
  const districtId = String(req.body?.districtId || '').trim().slice(0, 80);
  const districtName = String(req.body?.districtName || '').trim().slice(0, 120);
  const imageUrl = String(req.body?.imageUrl || '/images/hero-hampi.jpg').trim();

  if (!monumentId || !monumentName || !districtId) {
    res.status(400).json({ error: 'Missing monument details.' });
    return;
  }
  if (!isSafeLocalMediaUrl(imageUrl)) {
    res.status(400).json({ error: 'Invalid monument image path.' });
    return;
  }

  const db = getDb();
  db.prepare(`
    INSERT INTO user_favorite_monuments (account_id, monument_id, monument_name, district_id, district_name, image_url, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(account_id, monument_id) DO NOTHING
  `).run(req.user!.id, monumentId, monumentName, districtId, districtName, imageUrl, new Date().toISOString());

  res.status(201).json({ ok: true });
});

userRouter.delete('/favorites/monuments/:monumentId', (req: AuthenticatedRequest, res) => {
  const db = getDb();
  db.prepare('DELETE FROM user_favorite_monuments WHERE account_id = ? AND monument_id = ?').run(
    req.user!.id,
    req.params.monumentId,
  );
  res.json({ ok: true });
});

userRouter.post('/favorites/districts', (req: AuthenticatedRequest, res) => {
  if (rejectUnexpectedFields(req, res, ['districtId', 'districtName', 'region', 'imageUrl'])) return;
  const districtId = String(req.body?.districtId || '').trim().slice(0, 80);
  const districtName = String(req.body?.districtName || '').trim().slice(0, 120);
  const region = String(req.body?.region || '').trim().slice(0, 80);
  const imageUrl = String(req.body?.imageUrl || '/images/hero-hampi.jpg').trim();

  if (!districtId || !districtName) {
    res.status(400).json({ error: 'Missing district details.' });
    return;
  }
  if (!isSafeLocalMediaUrl(imageUrl)) {
    res.status(400).json({ error: 'Invalid district image path.' });
    return;
  }

  const db = getDb();
  db.prepare(`
    INSERT INTO user_favorite_districts (account_id, district_id, district_name, region, image_url, created_at)
    VALUES (?, ?, ?, ?, ?, ?)
    ON CONFLICT(account_id, district_id) DO NOTHING
  `).run(req.user!.id, districtId, districtName, region, imageUrl, new Date().toISOString());

  res.status(201).json({ ok: true });
});

userRouter.delete('/favorites/districts/:districtId', (req: AuthenticatedRequest, res) => {
  const db = getDb();
  db.prepare('DELETE FROM user_favorite_districts WHERE account_id = ? AND district_id = ?').run(
    req.user!.id,
    req.params.districtId,
  );
  res.json({ ok: true });
});

userRouter.post('/recent-views', (req: AuthenticatedRequest, res) => {
  if (rejectUnexpectedFields(req, res, ['itemType', 'itemId', 'itemTitle', 'districtId', 'imageUrl', 'routePath'])) {
    return;
  }
  const itemType = String(req.body?.itemType || 'district');
  const itemId = String(req.body?.itemId || '').trim().slice(0, 120);
  const itemTitle = String(req.body?.itemTitle || '').trim().slice(0, 160);
  const districtId = String(req.body?.districtId || '').trim().slice(0, 80);
  const imageUrl = String(req.body?.imageUrl || '').trim();
  const routePath = String(req.body?.routePath || '/').trim().slice(0, 200);

  if (!itemId || !itemTitle || !['monument', 'district', 'culture', 'article'].includes(itemType)) {
    res.status(400).json({ error: 'Invalid recent view payload.' });
    return;
  }
  if (!isSafeLocalMediaUrl(imageUrl)) {
    res.status(400).json({ error: 'Invalid image path.' });
    return;
  }
  if (!routePath.startsWith('/') || routePath.startsWith('//')) {
    res.status(400).json({ error: 'Invalid route path.' });
    return;
  }

  const db = getDb();
  db.prepare('DELETE FROM user_recent_views WHERE account_id = ? AND item_type = ? AND item_id = ?').run(
    req.user!.id,
    itemType,
    itemId,
  );
  db.prepare(`
    INSERT INTO user_recent_views (account_id, item_type, item_id, item_title, district_id, image_url, route_path, viewed_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `).run(req.user!.id, itemType, itemId, itemTitle, districtId, imageUrl, routePath, new Date().toISOString());

  db.prepare(`
    DELETE FROM user_recent_views
    WHERE account_id = ?
      AND id NOT IN (
        SELECT id FROM user_recent_views WHERE account_id = ? ORDER BY viewed_at DESC LIMIT 12
      )
  `).run(req.user!.id, req.user!.id);

  res.status(201).json({ ok: true });
});

import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import multer from 'multer';
import { getDb } from '../db.ts';
import {
  type AuthenticatedRequest,
  createRateLimitMiddleware,
  getClientIp,
  isSafeLocalMediaUrl,
  logSecurityEvent,
  rejectUnexpectedFields,
  requireAuth,
  validateUploadedImageFile,
} from '../security.ts';

const uploadsDir = path.resolve(process.cwd(), 'public/uploads');
fs.mkdirSync(uploadsDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadsDir),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase() || '.jpg';
    const safeExt = ['.jpg', '.jpeg', '.png', '.webp'].includes(ext) ? ext : '.jpg';
    cb(null, `voice-${Date.now()}-${crypto.randomBytes(6).toString('hex')}${safeExt}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => cb(null, /^image\/(jpeg|png|webp|jpg)$/i.test(file.mimetype)),
});

const voicesUploadLimit = createRateLimitMiddleware({
  prefix: 'voices-upload',
  maxAttempts: 15,
  windowMs: 15 * 60 * 1000,
  lockoutMs: 15 * 60 * 1000,
  keyByUser: true,
});

const voicesSubmitLimit = createRateLimitMiddleware({
  prefix: 'voices-submit',
  maxAttempts: 10,
  windowMs: 15 * 60 * 1000,
  lockoutMs: 15 * 60 * 1000,
  keyByUser: true,
});

const voicesReportLimit = createRateLimitMiddleware({
  prefix: 'voices-report',
  maxAttempts: 12,
  windowMs: 15 * 60 * 1000,
  lockoutMs: 15 * 60 * 1000,
  keyByUser: true,
});

export const VOICE_CATEGORIES = new Set([
  'folk-story',
  'traditional-recipe',
  'festival-photo',
  'artisan-interview',
  'traditional-art',
  'local-legend',
  'oral-history',
  'cultural-tradition',
  'personal-discovery',
]);

interface VoiceRow {
  id: string;
  author_id: string | null;
  author_name: string;
  author_avatar: string;
  is_seeded: number;
  title: string;
  story: string;
  district_id: string;
  district_name: string;
  category: string;
  image_url: string;
  source_context: string;
  status: 'PENDING_REVIEW' | 'APPROVED' | 'REJECTED';
  admin_note: string;
  reviewed_at: string | null;
  created_at: string;
  updated_at: string;
}

function mapVoiceRow(row: VoiceRow, currentUserId?: string, currentUserRole?: string) {
  const isOwner = Boolean(currentUserId && row.author_id && row.author_id === currentUserId);
  return {
    id: row.id,
    authorId: row.author_id,
    authorName: row.author_name,
    authorAvatar: row.author_avatar || '',
    isSeeded: row.is_seeded === 1,
    title: row.title,
    story: row.story,
    districtId: row.district_id,
    districtName: row.district_name,
    category: row.category,
    imageUrl: row.image_url || '',
    sourceContext: row.source_context || 'Community-Submitted Oral & Local Heritage',
    status: row.status,
    adminNote: row.admin_note || '',
    reviewedAt: row.reviewed_at,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    isOwner,
    canDelete: isOwner || currentUserRole === 'ADMIN',
  };
}

export const voicesRouter = express.Router();

// List approved Voices of Karnataka archive + authenticated user's own submissions
voicesRouter.get('/', (req: AuthenticatedRequest, res) => {
  const db = getDb();
  const district = String(req.query.district || '').trim().toLowerCase();
  const category = String(req.query.category || '').trim().toLowerCase();
  const q = String(req.query.q || '').trim().toLowerCase();

  let approvedRows = db
    .prepare(
      `
      SELECT * FROM voices_submissions
      WHERE status = 'APPROVED'
      ORDER BY created_at DESC
      LIMIT 150
    `,
    )
    .all() as unknown as VoiceRow[];

  if (district && district !== 'all') {
    approvedRows = approvedRows.filter(
      (r) => r.district_id.toLowerCase() === district || r.district_name.toLowerCase() === district,
    );
  }
  if (category && category !== 'all') {
    approvedRows = approvedRows.filter((r) => r.category.toLowerCase() === category);
  }
  if (q) {
    approvedRows = approvedRows.filter(
      (r) =>
        r.title.toLowerCase().includes(q) ||
        r.story.toLowerCase().includes(q) ||
        r.district_name.toLowerCase().includes(q) ||
        r.author_name.toLowerCase().includes(q),
    );
  }

  let mySubmissions: ReturnType<typeof mapVoiceRow>[] = [];
  if (req.user) {
    const mine = db
      .prepare(
        `
        SELECT * FROM voices_submissions
        WHERE author_id = ?
        ORDER BY created_at DESC
        LIMIT 50
      `,
      )
      .all(req.user.id) as unknown as VoiceRow[];
    mySubmissions = mine.map((r) => mapVoiceRow(r, req.user?.id, req.user?.role));
  }

  res.json({
    submissions: approvedRows.map((r) => mapVoiceRow(r, req.user?.id, req.user?.role)),
    mySubmissions,
  });
});

// Upload optional photograph for Voices submission
voicesRouter.post('/upload', requireAuth, voicesUploadLimit, upload.single('image'), (req: AuthenticatedRequest, res) => {
  if (!req.file) {
    res.status(400).json({ error: 'Please upload a valid JPG, PNG, or WEBP image (max 5 MB).' });
    return;
  }
  const check = validateUploadedImageFile(req.file.path, req);
  if (!check.valid) {
    res.status(400).json({ error: check.error });
    return;
  }
  res.status(201).json({ url: `/uploads/${req.file.filename}` });
});

// Submit a new Voices of Karnataka contribution (enters PENDING_REVIEW for Admin approval)
voicesRouter.post('/', requireAuth, voicesSubmitLimit, (req: AuthenticatedRequest, res) => {
  if (rejectUnexpectedFields(req, res, ['title', 'story', 'districtId', 'category', 'imageUrl'])) return;
  const title = String(req.body?.title || '').trim();
  const story = String(req.body?.story || '').trim();
  const districtId = String(req.body?.districtId || '').trim();
  const category = String(req.body?.category || 'folk-story').trim().toLowerCase();
  const imageUrl = String(req.body?.imageUrl || '').trim();

  if (title.length < 4 || title.length > 160) {
    res.status(400).json({ error: 'Title must be between 4 and 160 characters.' });
    return;
  }
  if (story.length < 30 || story.length > 5000) {
    res.status(400).json({ error: 'Story must be between 30 and 5000 characters.' });
    return;
  }
  if (!districtId) {
    res.status(400).json({ error: 'Please select a Karnataka district for this cultural voice.' });
    return;
  }
  if (!VOICE_CATEGORIES.has(category)) {
    res.status(400).json({ error: 'Invalid cultural voice category.' });
    return;
  }
  if (!isSafeLocalMediaUrl(imageUrl)) {
    res.status(400).json({ error: 'Invalid image reference.' });
    return;
  }

  const db = getDb();
  const districtRow = db.prepare('SELECT id, name FROM districts WHERE id = ?').get(districtId) as
    | { id: string; name: string }
    | undefined;
  if (!districtRow) {
    res.status(400).json({ error: 'Selected district was not found in Karnataka records.' });
    return;
  }

  const id = `voice-${crypto.randomUUID()}`;
  const now = new Date().toISOString();

  db.prepare(
    `
    INSERT INTO voices_submissions (
      id, author_id, author_name, author_avatar, is_seeded, title, story,
      district_id, district_name, category, image_url, source_context,
      status, admin_note, created_at, updated_at
    ) VALUES (?, ?, ?, ?, 0, ?, ?, ?, ?, ?, ?, 'Community-Submitted Oral & Local Heritage', 'PENDING_REVIEW', '', ?, ?)
  `,
  ).run(
    id,
    req.user!.id,
    req.user!.fullName,
    req.user!.avatarUrl || '',
    title,
    story,
    districtRow.id,
    districtRow.name,
    category,
    imageUrl,
    now,
    now,
  );

  const created = db.prepare('SELECT * FROM voices_submissions WHERE id = ?').get(id) as unknown as VoiceRow;
  res.status(201).json({
    submission: mapVoiceRow(created, req.user!.id, req.user!.role),
    message:
      'Thank you! Your cultural voice has been submitted for Admin review before publication in the public Voices of Karnataka archive.',
  });
});

// Delete own submission (or Admin)
voicesRouter.delete('/:id', requireAuth, (req: AuthenticatedRequest, res) => {
  const db = getDb();
  const row = db.prepare('SELECT * FROM voices_submissions WHERE id = ?').get(req.params.id) as
    | VoiceRow
    | undefined;
  if (!row) {
    res.status(404).json({ error: 'Submission not found.' });
    return;
  }
  const isOwner = Boolean(row.author_id && row.author_id === req.user!.id);
  if (!isOwner && req.user!.role !== 'ADMIN') {
    logSecurityEvent({
      eventType: 'IDOR_VOICE_DELETE_BLOCKED',
      actorId: req.user!.id,
      actorRole: req.user!.role,
      ipAddress: getClientIp(req),
      routePath: req.originalUrl,
      outcome: 'BLOCKED',
      detail: 'Attempted to delete another user voice submission',
    });
    res.status(403).json({ error: 'You do not have permission to delete this submission.' });
    return;
  }

  db.prepare('DELETE FROM voices_submissions WHERE id = ?').run(row.id);
  res.json({ ok: true });
});

// Report an approved submission for accuracy or moderation review
voicesRouter.post('/:id/report', requireAuth, voicesReportLimit, (req: AuthenticatedRequest, res) => {
  if (rejectUnexpectedFields(req, res, ['reason'])) return;
  const reason = String(req.body?.reason || '').trim();
  if (reason.length < 8 || reason.length > 500) {
    res.status(400).json({ error: 'Please explain your report in 8–500 characters.' });
    return;
  }

  const db = getDb();
  const existing = db.prepare('SELECT id FROM voices_submissions WHERE id = ?').get(req.params.id);
  if (!existing) {
    res.status(404).json({ error: 'Submission not found.' });
    return;
  }

  const dup = db
    .prepare(
      "SELECT id FROM voices_reports WHERE submission_id = ? AND reporter_id = ? AND status = 'OPEN'",
    )
    .get(req.params.id, req.user!.id);
  if (dup) {
    res.status(409).json({ error: 'You already have an open report on this Voices entry.' });
    return;
  }

  const reportId = `vrep-${crypto.randomUUID()}`;
  db.prepare(
    `
    INSERT INTO voices_reports (id, submission_id, reporter_id, reason, status, created_at)
    VALUES (?, ?, ?, ?, 'OPEN', ?)
  `,
  ).run(reportId, req.params.id, req.user!.id, reason, new Date().toISOString());

  res.status(201).json({ ok: true, message: 'Report sent to the HeritageHub Admin moderation queue.' });
});

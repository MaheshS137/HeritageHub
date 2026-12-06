import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import multer from 'multer';
import { getDb } from '../db.ts';
import {
  type AccountRow,
  type AuthenticatedRequest,
  createRateLimitMiddleware,
  getClientIp,
  isSafeLocalMediaUrl,
  logSecurityEvent,
  parseInterestsJson,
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
    cb(null, `community-${Date.now()}-${crypto.randomBytes(6).toString('hex')}${safeExt}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => cb(null, /^image\/(jpeg|png|webp|jpg)$/i.test(file.mimetype)),
});

const uploadRateLimit = createRateLimitMiddleware({
  prefix: 'community-upload',
  maxAttempts: 20,
  windowMs: 15 * 60 * 1000,
  lockoutMs: 15 * 60 * 1000,
  keyByUser: true,
});

const postRateLimit = createRateLimitMiddleware({
  prefix: 'community-post',
  maxAttempts: 15,
  windowMs: 15 * 60 * 1000,
  lockoutMs: 15 * 60 * 1000,
  keyByUser: true,
});

const commentRateLimit = createRateLimitMiddleware({
  prefix: 'community-comment',
  maxAttempts: 30,
  windowMs: 15 * 60 * 1000,
  lockoutMs: 15 * 60 * 1000,
  keyByUser: true,
});

const reportRateLimit = createRateLimitMiddleware({
  prefix: 'community-report',
  maxAttempts: 12,
  windowMs: 15 * 60 * 1000,
  lockoutMs: 15 * 60 * 1000,
  keyByUser: true,
});

export const communityRouter = express.Router();

const ALLOWED_CATEGORIES = new Set([
  'historical-monuments',
  'temples-religious',
  'forts-palaces',
  'archaeological-sites',
  'festivals-traditions',
  'folk-dance-music',
  'arts-handicrafts',
  'traditional-food',
  'travel-stories',
  'general-heritage',
]);

interface RawPostRow {
  id: string;
  author_id: string | null;
  author_name: string;
  author_avatar: string;
  author_role: string;
  author_district: string;
  author_bio: string;
  is_seeded: number;
  title: string;
  content: string;
  district_id: string;
  district_name: string;
  category_slug: string;
  image_url: string;
  status: string;
  created_at: string;
  updated_at: string;
  like_count: number;
  comment_count: number;
  liked_by_me: number;
}

function mapPost(row: RawPostRow, viewerId?: string, viewerRole?: string) {
  const isOwner = Boolean(viewerId && row.author_id && row.author_id === viewerId);
  const canModerate = viewerRole === 'ADMIN';
  return {
    id: row.id,
    authorId: row.author_id || '',
    authorName: row.author_name,
    authorAvatar: row.author_avatar || '',
    authorRole: row.author_role || 'USER',
    authorDistrict: row.author_district || '',
    isSeeded: row.is_seeded === 1,
    title: row.title || '',
    content: row.content,
    districtId: row.district_id || '',
    districtName: row.district_name || '',
    categorySlug: row.category_slug || 'general-heritage',
    imageUrl: row.image_url || '',
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    likeCount: Number(row.like_count || 0),
    commentCount: Number(row.comment_count || 0),
    likedByMe: Number(row.liked_by_me || 0) > 0,
    isOwner,
    canDelete: isOwner || canModerate,
  };
}

// Public feed: browse, filter by district/category, search by keyword
communityRouter.get('/posts', (req: AuthenticatedRequest, res) => {
  const db = getDb();
  const district = String(req.query.district || '').trim().toLowerCase();
  const category = String(req.query.category || '').trim().toLowerCase();
  const q = String(req.query.q || '').trim().toLowerCase();
  const viewerId = req.user?.id || '';

  const rows = db
    .prepare(
      `
      SELECT
        p.*,
        (SELECT COUNT(*) FROM community_likes l WHERE l.post_id = p.id) AS like_count,
        (SELECT COUNT(*) FROM community_comments c WHERE c.post_id = p.id) AS comment_count,
        (SELECT COUNT(*) FROM community_likes l2 WHERE l2.post_id = p.id AND l2.account_id = ?) AS liked_by_me
      FROM community_posts p
      WHERE p.status = 'ACTIVE'
      ORDER BY p.created_at DESC
      LIMIT 120
    `,
    )
    .all(viewerId) as unknown as RawPostRow[];

  const filtered = rows.filter((r) => {
    if (district && district !== 'all') {
      const matchId = (r.district_id || '').toLowerCase() === district;
      const matchName = (r.district_name || '').toLowerCase() === district;
      if (!matchId && !matchName) return false;
    }
    if (category && category !== 'all') {
      if ((r.category_slug || '').toLowerCase() !== category) return false;
    }
    if (q) {
      const haystack = `${r.title} ${r.content} ${r.author_name} ${r.district_name} ${r.category_slug}`.toLowerCase();
      if (!haystack.includes(q)) return false;
    }
    return true;
  });

  res.json({
    posts: filtered.map((r) => mapPost(r, req.user?.id, req.user?.role)),
  });
});

// Upload image for a community post
communityRouter.post('/upload', requireAuth, uploadRateLimit, upload.single('image'), (req: AuthenticatedRequest, res) => {
  if (!req.file) {
    res.status(400).json({ error: 'Please select a valid JPG, PNG, or WEBP image (max 5 MB).' });
    return;
  }
  const check = validateUploadedImageFile(req.file.path, req);
  if (!check.valid) {
    res.status(400).json({ error: check.error });
    return;
  }
  res.status(201).json({ url: `/uploads/${req.file.filename}` });
});

// Create a new community post
communityRouter.post('/posts', requireAuth, postRateLimit, (req: AuthenticatedRequest, res) => {
  if (rejectUnexpectedFields(req, res, ['title', 'content', 'districtId', 'categorySlug', 'imageUrl'])) return;
  const b = req.body || {};
  const title = String(b.title || '').trim().slice(0, 140);
  const content = String(b.content || '').trim();
  const districtId = String(b.districtId || '').trim().slice(0, 80);
  const categoryRaw = String(b.categorySlug || 'general-heritage').trim().toLowerCase();
  const categorySlug = ALLOWED_CATEGORIES.has(categoryRaw) ? categoryRaw : 'general-heritage';
  const imageUrl = String(b.imageUrl || '').trim();

  if (content.length < 8) {
    res.status(400).json({ error: 'Please write at least 8 characters to share your heritage experience.' });
    return;
  }
  if (content.length > 3000) {
    res.status(400).json({ error: 'Post content cannot exceed 3,000 characters.' });
    return;
  }
  if (!isSafeLocalMediaUrl(imageUrl)) {
    res.status(400).json({ error: 'Invalid image path.' });
    return;
  }

  const db = getDb();
  let districtName = '';
  let resolvedDistrictId = '';
  if (districtId) {
    const dist = db.prepare('SELECT id, name FROM districts WHERE id = ?').get(districtId) as
      | { id: string; name: string }
      | undefined;
    if (dist) {
      resolvedDistrictId = dist.id;
      districtName = dist.name;
    }
  }

  const id = `post-${crypto.randomUUID()}`;
  const now = new Date().toISOString();
  const u = req.user!;

  db.prepare(`
    INSERT INTO community_posts (
      id, author_id, author_name, author_avatar, author_role, author_district, author_bio,
      is_seeded, title, content, district_id, district_name, category_slug, image_url,
      status, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, 0, ?, ?, ?, ?, ?, ?, 'ACTIVE', ?, ?)
  `).run(
    id,
    u.id,
    u.fullName,
    u.avatarUrl || '',
    u.role,
    u.homeDistrict || '',
    u.bioIntro || '',
    title,
    content,
    resolvedDistrictId,
    districtName,
    categorySlug,
    imageUrl,
    now,
    now,
  );

  const created = db
    .prepare(
      `
      SELECT p.*, 0 AS like_count, 0 AS comment_count, 0 AS liked_by_me
      FROM community_posts p WHERE p.id = ?
    `,
    )
    .get(id) as unknown as RawPostRow;

  res.status(201).json({ post: mapPost(created, u.id, u.role) });
});

// Edit own post
communityRouter.put('/posts/:id', requireAuth, (req: AuthenticatedRequest, res) => {
  if (rejectUnexpectedFields(req, res, ['title', 'content', 'districtId', 'categorySlug', 'imageUrl'])) return;
  const db = getDb();
  const existing = db.prepare("SELECT * FROM community_posts WHERE id = ? AND status = 'ACTIVE'").get(req.params.id) as
    | RawPostRow
    | undefined;
  if (!existing) {
    res.status(404).json({ error: 'Post not found.' });
    return;
  }
  if (existing.author_id !== req.user!.id && req.user!.role !== 'ADMIN') {
    logSecurityEvent({
      eventType: 'IDOR_POST_EDIT_BLOCKED',
      actorId: req.user!.id,
      actorRole: req.user!.role,
      ipAddress: getClientIp(req),
      routePath: req.originalUrl,
      outcome: 'BLOCKED',
      detail: `Attempted to edit post owned by another user`,
    });
    res.status(403).json({ error: 'You can only edit your own posts.' });
    return;
  }

  const b = req.body || {};
  const title = String(b.title ?? existing.title).trim().slice(0, 140);
  const content = String(b.content ?? existing.content).trim();
  const categoryRaw = String(b.categorySlug ?? existing.category_slug).trim().toLowerCase();
  const categorySlug = ALLOWED_CATEGORIES.has(categoryRaw) ? categoryRaw : existing.category_slug;
  const imageUrl = String(b.imageUrl ?? existing.image_url).trim();
  const districtId = b.districtId !== undefined ? String(b.districtId || '').trim() : existing.district_id;

  if (content.length < 8 || content.length > 3000) {
    res.status(400).json({ error: 'Post content must be between 8 and 3,000 characters.' });
    return;
  }
  if (!isSafeLocalMediaUrl(imageUrl)) {
    res.status(400).json({ error: 'Invalid image path.' });
    return;
  }

  let resolvedDistrictId = '';
  let districtName = '';
  if (districtId) {
    const dist = db.prepare('SELECT id, name FROM districts WHERE id = ?').get(districtId) as
      | { id: string; name: string }
      | undefined;
    if (dist) {
      resolvedDistrictId = dist.id;
      districtName = dist.name;
    }
  }

  const now = new Date().toISOString();
  db.prepare(`
    UPDATE community_posts
    SET title = ?, content = ?, district_id = ?, district_name = ?, category_slug = ?, image_url = ?, updated_at = ?
    WHERE id = ?
  `).run(title, content, resolvedDistrictId, districtName, categorySlug, imageUrl, now, req.params.id);

  const updated = db
    .prepare(
      `
      SELECT
        p.*,
        (SELECT COUNT(*) FROM community_likes l WHERE l.post_id = p.id) AS like_count,
        (SELECT COUNT(*) FROM community_comments c WHERE c.post_id = p.id) AS comment_count,
        (SELECT COUNT(*) FROM community_likes l2 WHERE l2.post_id = p.id AND l2.account_id = ?) AS liked_by_me
      FROM community_posts p WHERE p.id = ?
    `,
    )
    .get(req.user!.id, req.params.id) as unknown as RawPostRow;

  res.json({ post: mapPost(updated, req.user!.id, req.user!.role) });
});

// Delete own post (or admin remove)
communityRouter.delete('/posts/:id', requireAuth, (req: AuthenticatedRequest, res) => {
  const db = getDb();
  const existing = db.prepare('SELECT author_id FROM community_posts WHERE id = ?').get(req.params.id) as
    | { author_id: string | null }
    | undefined;
  if (!existing) {
    res.status(404).json({ error: 'Post not found.' });
    return;
  }
  if (existing.author_id !== req.user!.id && req.user!.role !== 'ADMIN') {
    logSecurityEvent({
      eventType: 'IDOR_POST_DELETE_BLOCKED',
      actorId: req.user!.id,
      actorRole: req.user!.role,
      ipAddress: getClientIp(req),
      routePath: req.originalUrl,
      outcome: 'BLOCKED',
      detail: 'Attempted to delete post owned by another user',
    });
    res.status(403).json({ error: 'You can only delete your own posts.' });
    return;
  }
  db.prepare('DELETE FROM community_posts WHERE id = ?').run(req.params.id);
  res.json({ ok: true });
});

// Toggle like on a post
communityRouter.post('/posts/:id/like', requireAuth, (req: AuthenticatedRequest, res) => {
  const db = getDb();
  const post = db.prepare("SELECT id FROM community_posts WHERE id = ? AND status = 'ACTIVE'").get(req.params.id);
  if (!post) {
    res.status(404).json({ error: 'Post not found.' });
    return;
  }

  const existing = db
    .prepare('SELECT post_id FROM community_likes WHERE post_id = ? AND account_id = ?')
    .get(req.params.id, req.user!.id);

  let liked: boolean;
  if (existing) {
    db.prepare('DELETE FROM community_likes WHERE post_id = ? AND account_id = ?').run(req.params.id, req.user!.id);
    liked = false;
  } else {
    db.prepare('INSERT INTO community_likes (post_id, account_id, created_at) VALUES (?, ?, ?)').run(
      req.params.id,
      req.user!.id,
      new Date().toISOString(),
    );
    liked = true;
  }

  const likeCount = (
    db.prepare('SELECT COUNT(*) AS c FROM community_likes WHERE post_id = ?').get(req.params.id) as { c: number }
  ).c;

  res.json({ liked, likeCount });
});

// Fetch comments for a post (public)
communityRouter.get('/posts/:id/comments', (req: AuthenticatedRequest, res) => {
  const db = getDb();
  const post = db.prepare("SELECT id FROM community_posts WHERE id = ? AND status = 'ACTIVE'").get(req.params.id);
  if (!post) {
    res.status(404).json({ error: 'Post not found.' });
    return;
  }
  const rows = db
    .prepare('SELECT * FROM community_comments WHERE post_id = ? ORDER BY created_at ASC')
    .all(req.params.id) as Array<{
    id: string;
    post_id: string;
    account_id: string;
    author_name: string;
    author_avatar: string;
    content: string;
    created_at: string;
    updated_at: string;
  }>;

  const viewerId = req.user?.id;
  const isAdmin = req.user?.role === 'ADMIN';
  res.json({
    comments: rows.map((c) => ({
      id: c.id,
      postId: c.post_id,
      authorId: c.account_id,
      authorName: c.author_name,
      authorAvatar: c.author_avatar || '',
      content: c.content,
      createdAt: c.created_at,
      updatedAt: c.updated_at,
      isOwner: Boolean(viewerId && c.account_id === viewerId),
      canDelete: Boolean((viewerId && c.account_id === viewerId) || isAdmin),
    })),
  });
});

// Add comment to a post
communityRouter.post('/posts/:id/comments', requireAuth, commentRateLimit, (req: AuthenticatedRequest, res) => {
  if (rejectUnexpectedFields(req, res, ['content'])) return;
  const content = String(req.body?.content || '').trim();
  if (content.length < 2 || content.length > 1000) {
    res.status(400).json({ error: 'Comment must be between 2 and 1,000 characters.' });
    return;
  }

  const db = getDb();
  const post = db.prepare("SELECT id FROM community_posts WHERE id = ? AND status = 'ACTIVE'").get(req.params.id);
  if (!post) {
    res.status(404).json({ error: 'Post not found.' });
    return;
  }

  const id = `cmt-${crypto.randomUUID()}`;
  const now = new Date().toISOString();
  const u = req.user!;
  db.prepare(`
    INSERT INTO community_comments (id, post_id, account_id, author_name, author_avatar, content, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `).run(id, req.params.id, u.id, u.fullName, u.avatarUrl || '', content, now, now);

  res.status(201).json({
    comment: {
      id,
      postId: req.params.id,
      authorId: u.id,
      authorName: u.fullName,
      authorAvatar: u.avatarUrl || '',
      content,
      createdAt: now,
      updatedAt: now,
      isOwner: true,
      canDelete: true,
    },
  });
});

// Edit own comment
communityRouter.put('/comments/:commentId', requireAuth, (req: AuthenticatedRequest, res) => {
  if (rejectUnexpectedFields(req, res, ['content'])) return;
  const content = String(req.body?.content || '').trim();
  if (content.length < 2 || content.length > 1000) {
    res.status(400).json({ error: 'Comment must be between 2 and 1,000 characters.' });
    return;
  }

  const db = getDb();
  const existing = db.prepare('SELECT * FROM community_comments WHERE id = ?').get(req.params.commentId) as
    | { id: string; account_id: string }
    | undefined;
  if (!existing) {
    res.status(404).json({ error: 'Comment not found.' });
    return;
  }
  if (existing.account_id !== req.user!.id && req.user!.role !== 'ADMIN') {
    logSecurityEvent({
      eventType: 'IDOR_COMMENT_EDIT_BLOCKED',
      actorId: req.user!.id,
      actorRole: req.user!.role,
      ipAddress: getClientIp(req),
      routePath: req.originalUrl,
      outcome: 'BLOCKED',
      detail: 'Attempted to edit another user comment',
    });
    res.status(403).json({ error: 'You can only edit your own comments.' });
    return;
  }

  const now = new Date().toISOString();
  db.prepare('UPDATE community_comments SET content = ?, updated_at = ? WHERE id = ?').run(
    content,
    now,
    req.params.commentId,
  );
  res.json({ ok: true, content, updatedAt: now });
});

// Delete own comment (or admin)
communityRouter.delete('/comments/:commentId', requireAuth, (req: AuthenticatedRequest, res) => {
  const db = getDb();
  const existing = db.prepare('SELECT account_id FROM community_comments WHERE id = ?').get(req.params.commentId) as
    | { account_id: string }
    | undefined;
  if (!existing) {
    res.status(404).json({ error: 'Comment not found.' });
    return;
  }
  if (existing.account_id !== req.user!.id && req.user!.role !== 'ADMIN') {
    logSecurityEvent({
      eventType: 'IDOR_COMMENT_DELETE_BLOCKED',
      actorId: req.user!.id,
      actorRole: req.user!.role,
      ipAddress: getClientIp(req),
      routePath: req.originalUrl,
      outcome: 'BLOCKED',
      detail: 'Attempted to delete another user comment',
    });
    res.status(403).json({ error: 'You can only delete your own comments.' });
    return;
  }
  db.prepare('DELETE FROM community_comments WHERE id = ?').run(req.params.commentId);
  res.json({ ok: true });
});

// Report inappropriate post
communityRouter.post('/posts/:id/report', requireAuth, reportRateLimit, (req: AuthenticatedRequest, res) => {
  if (rejectUnexpectedFields(req, res, ['reason'])) return;
  const reason = String(req.body?.reason || '').trim();
  if (reason.length < 5 || reason.length > 500) {
    res.status(400).json({ error: 'Please describe the reason for reporting (5 to 500 characters).' });
    return;
  }

  const db = getDb();
  const post = db.prepare("SELECT id FROM community_posts WHERE id = ? AND status = 'ACTIVE'").get(req.params.id);
  if (!post) {
    res.status(404).json({ error: 'Post not found.' });
    return;
  }

  const dup = db
    .prepare("SELECT id FROM community_reports WHERE post_id = ? AND reporter_id = ? AND status = 'OPEN'")
    .get(req.params.id, req.user!.id);
  if (dup) {
    res.status(409).json({ error: 'You have already reported this post for moderation review.' });
    return;
  }

  const id = `rep-${crypto.randomUUID()}`;
  db.prepare(`
    INSERT INTO community_reports (id, post_id, reporter_id, reason, status, created_at)
    VALUES (?, ?, ?, ?, 'OPEN', ?)
  `).run(id, req.params.id, req.user!.id, reason, new Date().toISOString());

  res.status(201).json({ ok: true, message: 'Report submitted to HeritageHub moderators.' });
});

// Public contributor profile (strictly omits email, password hash, session version)
communityRouter.get('/profiles/:accountId', (req: AuthenticatedRequest, res) => {
  const db = getDb();
  const targetId = String(req.params.accountId || '').trim();
  const viewerId = req.user?.id || '';

  const account = db.prepare('SELECT * FROM accounts WHERE id = ? AND active = 1').get(targetId) as
    | AccountRow
    | undefined;

  const postRows = db
    .prepare(
      `
      SELECT
        p.*,
        (SELECT COUNT(*) FROM community_likes l WHERE l.post_id = p.id) AS like_count,
        (SELECT COUNT(*) FROM community_comments c WHERE c.post_id = p.id) AS comment_count,
        (SELECT COUNT(*) FROM community_likes l2 WHERE l2.post_id = p.id AND l2.account_id = ?) AS liked_by_me
      FROM community_posts p
      WHERE p.author_id = ? AND p.status = 'ACTIVE'
      ORDER BY p.created_at DESC
    `,
    )
    .all(viewerId, targetId) as unknown as RawPostRow[];

  if (account) {
    const isOwner = Boolean(viewerId && viewerId === account.id);
    const isAdmin = req.user?.role === 'ADMIN';
    const isPublic = Number(account.profile_public || 0) === 1;

    if (!isPublic && !isOwner && !isAdmin) {
      logSecurityEvent({
        eventType: 'PRIVATE_PROFILE_BLOCKED',
        actorId: viewerId || null,
        actorRole: req.user?.role || null,
        ipAddress: getClientIp(req),
        routePath: req.originalUrl,
        outcome: 'BLOCKED',
        detail: 'Unauthorised visitor attempted to read private user profile',
      });
      res.status(403).json({
        error: 'This user profile is private. Only the account owner can enable public profile visibility.',
      });
      return;
    }

    res.json({
      profile: {
        id: account.id,
        fullName: account.full_name,
        role: account.role,
        avatarUrl: account.avatar_url || '',
        bioIntro: account.bio_intro || '',
        homeDistrict: account.home_district || '',
        interests: parseInterestsJson(account.interests_json),
        memberSince: account.created_at,
        profilePublic: isPublic,
        isOwnProfile: isOwner,
      },
      posts: postRows.map((r) => mapPost(r, req.user?.id, req.user?.role)),
    });
    return;
  }

  // Fallback for seeded community contributor profiles
  if (postRows.length > 0 && postRows[0].is_seeded === 1) {
    const first = postRows[0];
    res.json({
      profile: {
        id: targetId,
        fullName: first.author_name,
        role: first.author_role || 'USER',
        avatarUrl: first.author_avatar || '',
        bioIntro: first.author_bio || 'Karnataka heritage community contributor.',
        homeDistrict: first.author_district || '',
        interests: [first.category_slug || 'historical-monuments'],
        memberSince: first.created_at,
        isOwnProfile: false,
      },
      posts: postRows.map((r) => mapPost(r, req.user?.id, req.user?.role)),
    });
    return;
  }

  res.status(404).json({ error: 'Community profile not found.' });
});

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
  resolveConfinedPath,
  validateUploadedImageFile,
} from '../security.ts';

// Private Passport travel photographs live outside public/ and require explicit authorization to read
const privateUploadsDir = path.resolve(process.cwd(), 'data/private-uploads');
fs.mkdirSync(privateUploadsDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, privateUploadsDir),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase() || '.jpg';
    const safeExt = ['.jpg', '.jpeg', '.png', '.webp'].includes(ext) ? ext : '.jpg';
    cb(null, `passport-${Date.now()}-${crypto.randomBytes(8).toString('hex')}${safeExt}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => cb(null, /^image\/(jpeg|png|webp|jpg)$/i.test(file.mimetype)),
});

const passportUploadLimit = createRateLimitMiddleware({
  prefix: 'passport-upload',
  maxAttempts: 20,
  windowMs: 15 * 60 * 1000,
  lockoutMs: 15 * 60 * 1000,
  keyByUser: true,
});

interface VisitedRow {
  id: string;
  account_id: string;
  destination_key: string;
  destination_type: 'monument' | 'district' | 'culture' | 'story';
  destination_name: string;
  district_id: string;
  district_name: string;
  category_tag: string;
  visited_date: string;
  personal_note: string;
  photo_url: string;
  created_at: string;
  updated_at: string;
}

export interface PassportBadge {
  id: string;
  name: string;
  description: string;
  earned: boolean;
  progress: number;
  target: number;
  criteriaNote: string;
}

function isFortVisit(row: VisitedRow): boolean {
  const hay = `${row.category_tag} ${row.destination_name}`.toLowerCase();
  return hay.includes('fort') || hay.includes('palace') || hay.includes('durga') || hay.includes('kote');
}

function isTempleVisit(row: VisitedRow): boolean {
  const hay = `${row.category_tag} ${row.destination_name}`.toLowerCase();
  return (
    hay.includes('temple') ||
    hay.includes('matha') ||
    hay.includes('shrine') ||
    hay.includes('cave') ||
    hay.includes('basadi') ||
    hay.includes('pattadakal') ||
    hay.includes('belur') ||
    hay.includes('halebidu') ||
    hay.includes('shravanabelagola')
  );
}

function buildPassportSnapshot(accountId: string, includePrivate: boolean) {
  const db = getDb();
  const account = db.prepare('SELECT * FROM accounts WHERE id = ? AND active = 1').get(accountId) as
    | AccountRow
    | undefined;
  if (!account) return null;

  const profileRow = db
    .prepare('SELECT is_public, tagline, updated_at FROM passport_profiles WHERE account_id = ?')
    .get(accountId) as { is_public: number; tagline: string; updated_at: string } | undefined;

  const isPublic = profileRow?.is_public === 1;
  if (!includePrivate && !isPublic) {
    return null;
  }

  const visits = db
    .prepare('SELECT * FROM user_visited_places WHERE account_id = ? ORDER BY created_at DESC')
    .all(accountId) as unknown as VisitedRow[];

  const totalDistricts = (
    db.prepare('SELECT COUNT(*) AS c FROM districts').get() as { c: number }
  ).c || 31;

  const visitedDistrictIds = Array.from(new Set(visits.map((v) => v.district_id).filter(Boolean)));
  const fortVisitsCount = visits.filter(isFortVisit).length;
  const templeVisitsCount = visits.filter(isTempleVisit).length;

  const tripsCount = (
    db.prepare('SELECT COUNT(*) AS c FROM trip_itineraries WHERE account_id = ?').get(accountId) as {
      c: number;
    }
  ).c;

  const approvedVoicesCount = (
    db
      .prepare(
        "SELECT COUNT(*) AS c FROM voices_submissions WHERE author_id = ? AND status = 'APPROVED'",
      )
      .get(accountId) as { c: number }
  ).c;

  const communityPostsCount = (
    db
      .prepare("SELECT COUNT(*) AS c FROM community_posts WHERE author_id = ? AND status = 'ACTIVE'")
      .get(accountId) as { c: number }
  ).c;

  const visitPhotosCount = visits.filter((v) => Boolean(v.photo_url)).length;
  const voicePhotosCount = (
    db
      .prepare(
        "SELECT COUNT(*) AS c FROM voices_submissions WHERE author_id = ? AND status = 'APPROVED' AND image_url != ''",
      )
      .get(accountId) as { c: number }
  ).c;
  const communityPhotosCount = (
    db
      .prepare(
        "SELECT COUNT(*) AS c FROM community_posts WHERE author_id = ? AND status = 'ACTIVE' AND image_url != ''",
      )
      .get(accountId) as { c: number }
  ).c;

  const totalUploadedPhotos = visitPhotosCount + voicePhotosCount + communityPhotosCount;
  const totalStoriesContributed = approvedVoicesCount + communityPostsCount;

  const favoriteMonuments = db
    .prepare(
      'SELECT monument_id, monument_name, district_id, district_name, image_url, created_at FROM user_favorite_monuments WHERE account_id = ? ORDER BY created_at DESC',
    )
    .all(accountId) as Array<{
    monument_id: string;
    monument_name: string;
    district_id: string;
    district_name: string;
    image_url: string;
    created_at: string;
  }>;

  // Genuine achievement calculation strictly from persisted database records
  const badges: PassportBadge[] = [
    {
      id: 'first-discovery',
      name: 'First Heritage Discovery',
      description: 'Explicitly mark your first Karnataka heritage site or district as visited.',
      earned: visits.length >= 1,
      progress: Math.min(visits.length, 1),
      target: 1,
      criteriaNote: 'Requires 1 marked visit',
    },
    {
      id: 'heritage-explorer',
      name: 'Heritage Explorer',
      description: 'Log visits to at least 5 distinct Karnataka heritage destinations.',
      earned: visits.length >= 5,
      progress: Math.min(visits.length, 5),
      target: 5,
      criteriaNote: 'Requires 5 marked visits',
    },
    {
      id: 'fort-explorer',
      name: 'Fort Explorer',
      description: 'Visit and record at least 2 Karnataka hill forts or royal palaces.',
      earned: fortVisitsCount >= 2,
      progress: Math.min(fortVisitsCount, 2),
      target: 2,
      criteriaNote: 'Requires 2 fort or palace visits',
    },
    {
      id: 'temple-explorer',
      name: 'Temple Explorer',
      description: 'Visit and record at least 2 temples, shrines, or cave sanctuaries.',
      earned: templeVisitsCount >= 2,
      progress: Math.min(templeVisitsCount, 2),
      target: 2,
      criteriaNote: 'Requires 2 temple visits',
    },
    {
      id: 'district-explorer',
      name: 'Karnataka District Explorer',
      description: 'Explore and record heritage visits across 5 or more Karnataka districts.',
      earned: visitedDistrictIds.length >= 5,
      progress: Math.min(visitedDistrictIds.length, 5),
      target: 5,
      criteriaNote: 'Requires visits in 5 districts',
    },
    {
      id: 'cultural-storyteller',
      name: 'Cultural Storyteller',
      description: 'Publish a Heritage Community story or earn approval on a Voices of Karnataka archive entry.',
      earned: totalStoriesContributed >= 1,
      progress: Math.min(totalStoriesContributed, 1),
      target: 1,
      criteriaNote: 'Requires 1 community post or approved Voice',
    },
    {
      id: 'heritage-photographer',
      name: 'Heritage Photographer',
      description: 'Upload at least 2 original photographs across Passport visits, Community posts, or approved Voices.',
      earned: totalUploadedPhotos >= 2,
      progress: Math.min(totalUploadedPhotos, 2),
      target: 2,
      criteriaNote: 'Requires 2 uploaded heritage photos',
    },
  ];

  const mappedVisits = visits.map((v) => ({
    id: v.id,
    destinationKey: v.destination_key,
    destinationType: v.destination_type,
    destinationName: v.destination_name,
    districtId: v.district_id,
    districtName: v.district_name,
    categoryTag: v.category_tag,
    visitedDate: v.visited_date,
    personalNote: v.personal_note,
    photoUrl: v.photo_url,
    createdAt: v.created_at,
    updatedAt: v.updated_at,
  }));

  return {
    holder: {
      id: account.id,
      fullName: account.full_name,
      role: account.role,
      bioIntro: account.bio_intro || '',
      avatarUrl: account.avatar_url || '',
      homeDistrict: account.home_district || '',
      interests: parseInterestsJson(account.interests_json),
      memberSince: account.created_at,
      // Explicitly omit email on public shares
      ...(includePrivate ? { email: account.email } : {}),
    },
    settings: {
      isPublic,
      tagline: profileRow?.tagline || '',
      sharePath: `/passport/share/${account.id}`,
    },
    stats: {
      visitedDestinationsCount: visits.length,
      visitedDistrictsCount: visitedDistrictIds.length,
      totalDistricts,
      tripsPlannedCount: tripsCount,
      approvedVoicesCount,
      communityPostsCount,
      uploadedPhotosCount: totalUploadedPhotos,
      favoritesCount: favoriteMonuments.length,
      earnedBadgesCount: badges.filter((b) => b.earned).length,
      totalBadgesCount: badges.length,
    },
    visitedDistrictIds,
    visits: mappedVisits,
    favoriteMonuments: favoriteMonuments.map((m) => ({
      monumentId: m.monument_id,
      monumentName: m.monument_name,
      districtId: m.district_id,
      districtName: m.district_name,
      imageUrl: m.image_url,
      createdAt: m.created_at,
    })),
    badges,
  };
}

export const passportRouter = express.Router();

// Authenticated user's full Heritage Passport
passportRouter.get('/me', requireAuth, (req: AuthenticatedRequest, res) => {
  const snapshot = buildPassportSnapshot(req.user!.id, true);
  if (!snapshot) {
    res.status(404).json({ error: 'Passport profile not found.' });
    return;
  }
  res.json(snapshot);
});

// Public read-only shared Passport (only when opted in by user)
passportRouter.get('/public/:accountId', (req, res) => {
  const snapshot = buildPassportSnapshot(req.params.accountId, false);
  if (!snapshot) {
    res.status(404).json({ error: 'This Heritage Passport is private or does not exist.' });
    return;
  }
  res.json(snapshot);
});

// Serve private Passport media strictly to the owner, Admin, or visitors when Passport is explicitly public
passportRouter.get('/media/:filename', (req: AuthenticatedRequest, res) => {
  const safePath = resolveConfinedPath(privateUploadsDir, req.params.filename);
  if (!safePath) {
    logSecurityEvent({
      eventType: 'PATH_TRAVERSAL_BLOCKED',
      actorId: req.user?.id,
      actorRole: req.user?.role,
      ipAddress: getClientIp(req),
      routePath: req.originalUrl,
      outcome: 'BLOCKED',
      detail: 'Invalid private media filename rejected',
    });
    res.status(400).json({ error: 'Invalid media filename.' });
    return;
  }

  const db = getDb();
  const meta = db
    .prepare('SELECT filename, owner_id, mime_type FROM private_media_files WHERE filename = ?')
    .get(req.params.filename) as { filename: string; owner_id: string; mime_type: string } | undefined;

  if (!meta) {
    res.status(404).json({ error: 'Media file not found.' });
    return;
  }

  const isOwner = Boolean(req.user && req.user.id === meta.owner_id);
  const isAdmin = req.user?.role === 'ADMIN';
  let ownerPassportPublic = false;
  if (!isOwner && !isAdmin) {
    const prof = db
      .prepare('SELECT is_public FROM passport_profiles WHERE account_id = ?')
      .get(meta.owner_id) as { is_public: number } | undefined;
    ownerPassportPublic = prof?.is_public === 1;
  }

  if (!isOwner && !isAdmin && !ownerPassportPublic) {
    logSecurityEvent({
      eventType: 'PRIVATE_MEDIA_BLOCKED',
      actorId: req.user?.id,
      actorRole: req.user?.role,
      ipAddress: getClientIp(req),
      routePath: req.originalUrl,
      outcome: 'BLOCKED',
      detail: 'Unauthorised attempt to access private Passport photo',
    });
    res.status(403).json({ error: 'You do not have permission to view this private travel photograph.' });
    return;
  }

  if (!fs.existsSync(safePath)) {
    res.status(404).json({ error: 'Media file not found.' });
    return;
  }

  res.setHeader('Content-Type', meta.mime_type);
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Content-Disposition', 'inline');
  res.setHeader('Cache-Control', 'private, no-store');
  res.sendFile(safePath);
});

// Upload personal heritage travel photo for a Passport visit (stored privately outside public/)
passportRouter.post('/upload', requireAuth, passportUploadLimit, upload.single('image'), (req: AuthenticatedRequest, res) => {
  if (!req.file) {
    res.status(400).json({ error: 'Please upload a valid JPG, PNG, or WEBP photo (max 5 MB).' });
    return;
  }
  const check = validateUploadedImageFile(req.file.path, req);
  if (!check.valid) {
    res.status(400).json({ error: check.error });
    return;
  }

  const db = getDb();
  db.prepare(
    `
    INSERT INTO private_media_files (filename, owner_id, purpose, mime_type, created_at)
    VALUES (?, ?, 'passport', ?, ?)
  `,
  ).run(req.file.filename, req.user!.id, check.detectedMime, new Date().toISOString());

  res.status(201).json({ url: `/api/passport/media/${req.file.filename}` });
});

// Explicitly mark a destination as visited (or update existing visit note/date/photo)
passportRouter.post('/visits', requireAuth, (req: AuthenticatedRequest, res) => {
  if (
    rejectUnexpectedFields(req, res, [
      'destinationKey',
      'destinationType',
      'destinationName',
      'districtId',
      'districtName',
      'categoryTag',
      'visitedDate',
      'personalNote',
      'photoUrl',
    ])
  ) {
    return;
  }
  const destinationKey = String(req.body?.destinationKey || '').trim().slice(0, 140);
  const destinationType = String(req.body?.destinationType || 'monument').trim();
  const destinationName = String(req.body?.destinationName || '').trim().slice(0, 160);
  const districtId = String(req.body?.districtId || '').trim().slice(0, 80);
  const districtName = String(req.body?.districtName || '').trim().slice(0, 120);
  const categoryTag = String(req.body?.categoryTag || 'monument').trim().slice(0, 60);
  const visitedDate = String(req.body?.visitedDate || '').trim().slice(0, 32);
  const personalNote = String(req.body?.personalNote || '').trim().slice(0, 1200);
  const photoUrl = String(req.body?.photoUrl || '').trim();

  if (!destinationKey || !destinationName || !districtId) {
    res.status(400).json({ error: 'Destination key, name, and district are required.' });
    return;
  }
  if (!['monument', 'district', 'culture', 'story'].includes(destinationType)) {
    res.status(400).json({ error: 'Invalid destination type.' });
    return;
  }
  if (!isSafeLocalMediaUrl(photoUrl)) {
    res.status(400).json({ error: 'Invalid visit photograph reference.' });
    return;
  }

  const db = getDb();
  const distRow = db.prepare('SELECT id, name FROM districts WHERE id = ?').get(districtId) as
    | { id: string; name: string }
    | undefined;
  const resolvedDistrictName = distRow?.name || districtName || districtId;
  const now = new Date().toISOString();

  const existing = db
    .prepare('SELECT id FROM user_visited_places WHERE account_id = ? AND destination_key = ?')
    .get(req.user!.id, destinationKey) as { id: string } | undefined;

  if (existing) {
    db.prepare(
      `
      UPDATE user_visited_places
      SET destination_name = ?, district_id = ?, district_name = ?, category_tag = ?,
          visited_date = ?, personal_note = ?, photo_url = ?, updated_at = ?
      WHERE id = ? AND account_id = ?
    `,
    ).run(
      destinationName,
      districtId,
      resolvedDistrictName,
      categoryTag,
      visitedDate || now.slice(0, 10),
      personalNote,
      photoUrl,
      now,
      existing.id,
      req.user!.id,
    );
  } else {
    const id = `visit-${crypto.randomUUID()}`;
    db.prepare(
      `
      INSERT INTO user_visited_places (
        id, account_id, destination_key, destination_type, destination_name,
        district_id, district_name, category_tag, visited_date, personal_note,
        photo_url, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `,
    ).run(
      id,
      req.user!.id,
      destinationKey,
      destinationType,
      destinationName,
      districtId,
      resolvedDistrictName,
      categoryTag,
      visitedDate || now.slice(0, 10),
      personalNote,
      photoUrl,
      now,
      now,
    );
  }

  const snapshot = buildPassportSnapshot(req.user!.id, true);
  res.status(existing ? 200 : 201).json(snapshot);
});

// Remove an explicit visit record (strictly owned by authenticated user)
passportRouter.delete('/visits/:id', requireAuth, (req: AuthenticatedRequest, res) => {
  const db = getDb();
  const existing = db
    .prepare('SELECT id, account_id FROM user_visited_places WHERE id = ?')
    .get(req.params.id) as { id: string; account_id: string } | undefined;
  if (!existing) {
    res.status(404).json({ error: 'Visit record not found.' });
    return;
  }
  if (existing.account_id !== req.user!.id) {
    logSecurityEvent({
      eventType: 'IDOR_VISIT_DELETE_BLOCKED',
      actorId: req.user!.id,
      actorRole: req.user!.role,
      ipAddress: getClientIp(req),
      routePath: req.originalUrl,
      outcome: 'BLOCKED',
      detail: 'Attempted to delete another user passport visit',
    });
    res.status(403).json({ error: 'You can only remove your own Passport visit records.' });
    return;
  }
  db.prepare('DELETE FROM user_visited_places WHERE id = ? AND account_id = ?').run(
    req.params.id,
    req.user!.id,
  );
  const snapshot = buildPassportSnapshot(req.user!.id, true);
  res.json(snapshot);
});

// Update Passport public sharing setting, tagline, and heritage interests
passportRouter.patch('/settings', requireAuth, (req: AuthenticatedRequest, res) => {
  if (rejectUnexpectedFields(req, res, ['isPublic', 'tagline', 'interests'])) return;
  const isPublic = Boolean(req.body?.isPublic);
  const tagline = String(req.body?.tagline || '').trim().slice(0, 180);
  const interests = Array.isArray(req.body?.interests)
    ? req.body.interests.map((x: unknown) => String(x || '').trim()).filter(Boolean).slice(0, 12)
    : null;

  const db = getDb();
  const now = new Date().toISOString();

  db.prepare(
    `
    INSERT INTO passport_profiles (account_id, is_public, tagline, updated_at)
    VALUES (?, ?, ?, ?)
    ON CONFLICT(account_id) DO UPDATE SET
      is_public = excluded.is_public,
      tagline = excluded.tagline,
      updated_at = excluded.updated_at
  `,
  ).run(req.user!.id, isPublic ? 1 : 0, tagline, now);

  if (interests !== null) {
    db.prepare('UPDATE accounts SET interests_json = ?, updated_at = ? WHERE id = ?').run(
      JSON.stringify(interests),
      now,
      req.user!.id,
    );
  }

  const snapshot = buildPassportSnapshot(req.user!.id, true);
  res.json(snapshot);
});

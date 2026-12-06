import crypto from 'node:crypto';
import express from 'express';
import { getDb } from '../db.ts';
import {
  type AuthenticatedRequest,
  createRateLimitMiddleware,
  getClientIp,
  isSafeLocalMediaUrl,
  logSecurityEvent,
  rejectUnexpectedFields,
  requireAuth,
} from '../security.ts';

export const tripsRouter = express.Router();

const tripWriteLimit = createRateLimitMiddleware({
  prefix: 'trip-write',
  maxAttempts: 30,
  windowMs: 15 * 60 * 1000,
  lockoutMs: 15 * 60 * 1000,
  keyByUser: true,
});

tripsRouter.use(requireAuth);

interface TripRow {
  id: string;
  account_id: string;
  name: string;
  start_location: string;
  start_date: string;
  total_days: number;
  notes: string;
  created_at: string;
  updated_at: string;
}

interface StopRow {
  id: string;
  trip_id: string;
  day_number: number;
  sort_order: number;
  destination_id: string;
  destination_name: string;
  district_id: string;
  district_name: string;
  category_label: string;
  lat: number | null;
  lng: number | null;
  image_url: string;
  notes: string;
  user_time_estimate: string;
}

function hydrateTrips(accountId: string) {
  const db = getDb();
  const trips = db
    .prepare('SELECT * FROM trip_itineraries WHERE account_id = ? ORDER BY updated_at DESC')
    .all(accountId) as unknown as TripRow[];

  const getStops = db.prepare(
    'SELECT * FROM trip_stops WHERE trip_id = ? ORDER BY day_number ASC, sort_order ASC',
  );

  return trips.map((t) => {
    const stops = getStops.all(t.id) as unknown as StopRow[];
    return {
      id: t.id,
      name: t.name,
      startLocation: t.start_location,
      startDate: t.start_date,
      totalDays: t.total_days,
      notes: t.notes,
      createdAt: t.created_at,
      updatedAt: t.updated_at,
      stops: stops.map((s) => ({
        id: s.id,
        dayNumber: s.day_number,
        sortOrder: s.sort_order,
        destinationId: s.destination_id,
        destinationName: s.destination_name,
        districtId: s.district_id,
        districtName: s.district_name,
        categoryLabel: s.category_label,
        lat: s.lat,
        lng: s.lng,
        imageUrl: s.image_url,
        notes: s.notes,
        userTimeEstimate: s.user_time_estimate,
      })),
    };
  });
}

function normalizeStops(rawStops: unknown, maxDays: number) {
  if (!Array.isArray(rawStops)) return [];
  return rawStops.slice(0, 80).map((item, idx) => {
    const s = (item || {}) as Record<string, unknown>;
    const dayRaw = Math.floor(Number(s.dayNumber || 1));
    const dayNumber = Math.max(1, Math.min(maxDays, Number.isFinite(dayRaw) ? dayRaw : 1));
    const latNum = s.lat !== null && s.lat !== undefined && s.lat !== '' ? Number(s.lat) : null;
    const lngNum = s.lng !== null && s.lng !== undefined && s.lng !== '' ? Number(s.lng) : null;
    const imageRaw = String(s.imageUrl || '').trim();
    return {
      id: `stop-${crypto.randomUUID()}`,
      dayNumber,
      sortOrder: Number.isFinite(Number(s.sortOrder)) ? Number(s.sortOrder) : idx,
      destinationId: String(s.destinationId || `dest-${idx}`).trim().slice(0, 120),
      destinationName: String(s.destinationName || 'Karnataka Heritage Stop').trim().slice(0, 160),
      districtId: String(s.districtId || '').trim().slice(0, 80),
      districtName: String(s.districtName || '').trim().slice(0, 100),
      categoryLabel: String(s.categoryLabel || 'Heritage Site').trim().slice(0, 80),
      lat: latNum !== null && Number.isFinite(latNum) ? latNum : null,
      lng: lngNum !== null && Number.isFinite(lngNum) ? lngNum : null,
      imageUrl: isSafeLocalMediaUrl(imageRaw) ? imageRaw : '',
      notes: String(s.notes || '').trim().slice(0, 600),
      userTimeEstimate: String(s.userTimeEstimate || '').trim().slice(0, 80),
    };
  });
}

// Get current user's saved trips
tripsRouter.get('/', (req: AuthenticatedRequest, res) => {
  res.json({ trips: hydrateTrips(req.user!.id) });
});

// Get a single saved trip strictly owned by the authenticated user (prevents IDOR)
tripsRouter.get('/:id', (req: AuthenticatedRequest, res) => {
  const db = getDb();
  const existing = db.prepare('SELECT id, account_id FROM trip_itineraries WHERE id = ?').get(req.params.id) as
    | { id: string; account_id: string }
    | undefined;
  if (!existing) {
    res.status(404).json({ error: 'Trip itinerary not found.' });
    return;
  }
  if (existing.account_id !== req.user!.id) {
    logSecurityEvent({
      eventType: 'IDOR_TRIP_READ_BLOCKED',
      actorId: req.user!.id,
      actorRole: req.user!.role,
      ipAddress: getClientIp(req),
      routePath: req.originalUrl,
      outcome: 'BLOCKED',
      detail: 'Attempted to read another user saved trip',
    });
    res.status(403).json({ error: 'You do not have permission to view this saved trip.' });
    return;
  }
  const all = hydrateTrips(req.user!.id);
  const trip = all.find((t) => t.id === existing.id);
  res.json({ trip });
});

// Create a new saved trip
tripsRouter.post('/', tripWriteLimit, (req: AuthenticatedRequest, res) => {
  if (rejectUnexpectedFields(req, res, ['name', 'startLocation', 'startDate', 'totalDays', 'notes', 'stops'])) {
    return;
  }
  const b = req.body || {};
  const name = String(b.name || '').trim();
  const startLocation = String(b.startLocation || '').trim().slice(0, 120);
  const startDate = String(b.startDate || '').trim().slice(0, 20);
  const totalDays = Math.max(1, Math.min(14, Math.floor(Number(b.totalDays || 1)) || 1));
  const notes = String(b.notes || '').trim().slice(0, 1000);

  if (name.length < 2 || name.length > 140) {
    res.status(400).json({ error: 'Trip name must be between 2 and 140 characters.' });
    return;
  }

  const stops = normalizeStops(b.stops, totalDays);
  const db = getDb();
  const id = `trip-${crypto.randomUUID()}`;
  const now = new Date().toISOString();

  db.exec('BEGIN IMMEDIATE');
  try {
    db.prepare(`
      INSERT INTO trip_itineraries (id, account_id, name, start_location, start_date, total_days, notes, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(id, req.user!.id, name, startLocation, startDate, totalDays, notes, now, now);

    const insertStop = db.prepare(`
      INSERT INTO trip_stops (
        id, trip_id, day_number, sort_order, destination_id, destination_name,
        district_id, district_name, category_label, lat, lng, image_url, notes, user_time_estimate
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    for (const s of stops) {
      insertStop.run(
        s.id,
        id,
        s.dayNumber,
        s.sortOrder,
        s.destinationId,
        s.destinationName,
        s.districtId,
        s.districtName,
        s.categoryLabel,
        s.lat,
        s.lng,
        s.imageUrl,
        s.notes,
        s.userTimeEstimate,
      );
    }
    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }

  const all = hydrateTrips(req.user!.id);
  const created = all.find((t) => t.id === id);
  res.status(201).json({ trip: created, trips: all });
});

// Update an existing trip owned by the user
tripsRouter.put('/:id', tripWriteLimit, (req: AuthenticatedRequest, res) => {
  if (rejectUnexpectedFields(req, res, ['name', 'startLocation', 'startDate', 'totalDays', 'notes', 'stops'])) {
    return;
  }
  const db = getDb();
  const existing = db.prepare('SELECT id, account_id FROM trip_itineraries WHERE id = ?').get(req.params.id) as
    | { id: string; account_id: string }
    | undefined;
  if (!existing) {
    res.status(404).json({ error: 'Trip itinerary not found.' });
    return;
  }
  if (existing.account_id !== req.user!.id) {
    logSecurityEvent({
      eventType: 'IDOR_TRIP_EDIT_BLOCKED',
      actorId: req.user!.id,
      actorRole: req.user!.role,
      ipAddress: getClientIp(req),
      routePath: req.originalUrl,
      outcome: 'BLOCKED',
      detail: 'Attempted to modify another user saved trip',
    });
    res.status(403).json({ error: 'You can only edit your own trips.' });
    return;
  }

  const b = req.body || {};
  const name = String(b.name || '').trim();
  const startLocation = String(b.startLocation || '').trim().slice(0, 120);
  const startDate = String(b.startDate || '').trim().slice(0, 20);
  const totalDays = Math.max(1, Math.min(14, Math.floor(Number(b.totalDays || 1)) || 1));
  const notes = String(b.notes || '').trim().slice(0, 1000);

  if (name.length < 2 || name.length > 140) {
    res.status(400).json({ error: 'Trip name must be between 2 and 140 characters.' });
    return;
  }

  const stops = normalizeStops(b.stops, totalDays);
  const now = new Date().toISOString();

  db.exec('BEGIN IMMEDIATE');
  try {
    db.prepare(`
      UPDATE trip_itineraries
      SET name = ?, start_location = ?, start_date = ?, total_days = ?, notes = ?, updated_at = ?
      WHERE id = ?
    `).run(name, startLocation, startDate, totalDays, notes, now, req.params.id);

    db.prepare('DELETE FROM trip_stops WHERE trip_id = ?').run(req.params.id);

    const insertStop = db.prepare(`
      INSERT INTO trip_stops (
        id, trip_id, day_number, sort_order, destination_id, destination_name,
        district_id, district_name, category_label, lat, lng, image_url, notes, user_time_estimate
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    for (const s of stops) {
      insertStop.run(
        s.id,
        req.params.id,
        s.dayNumber,
        s.sortOrder,
        s.destinationId,
        s.destinationName,
        s.districtId,
        s.districtName,
        s.categoryLabel,
        s.lat,
        s.lng,
        s.imageUrl,
        s.notes,
        s.userTimeEstimate,
      );
    }
    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }

  const all = hydrateTrips(req.user!.id);
  const updated = all.find((t) => t.id === req.params.id);
  res.json({ trip: updated, trips: all });
});

// Delete an existing trip owned by the user
tripsRouter.delete('/:id', (req: AuthenticatedRequest, res) => {
  const db = getDb();
  const existing = db.prepare('SELECT id, account_id FROM trip_itineraries WHERE id = ?').get(req.params.id) as
    | { id: string; account_id: string }
    | undefined;
  if (!existing) {
    res.status(404).json({ error: 'Trip itinerary not found.' });
    return;
  }
  if (existing.account_id !== req.user!.id) {
    logSecurityEvent({
      eventType: 'IDOR_TRIP_DELETE_BLOCKED',
      actorId: req.user!.id,
      actorRole: req.user!.role,
      ipAddress: getClientIp(req),
      routePath: req.originalUrl,
      outcome: 'BLOCKED',
      detail: 'Attempted to delete another user saved trip',
    });
    res.status(403).json({ error: 'You can only delete your own trips.' });
    return;
  }

  db.prepare('DELETE FROM trip_itineraries WHERE id = ?').run(req.params.id);
  res.json({ ok: true });
});

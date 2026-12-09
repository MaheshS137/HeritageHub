import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';

const DB_PATH = path.resolve(process.cwd(), process.env.HERITAGEHUB_DB_PATH || 'data/heritagehub.db');

let dbInstance: DatabaseSync | null = null;

function removeWalSidecars(dbPath: string): void {
  for (const suffix of ['-wal', '-shm']) {
    const sidecar = `${dbPath}${suffix}`;
    try {
      if (fs.existsSync(sidecar)) fs.unlinkSync(sidecar);
    } catch {
      // Ignore cleanup errors for stale sidecar files
    }
  }
}

function recoverCorruptDatabase(dbPath: string): void {
  const dir = path.dirname(dbPath);
  const baseName = path.basename(dbPath);
  const stamp = Date.now();

  try {
    if (fs.existsSync(dbPath)) {
      fs.renameSync(dbPath, path.join(dir, `${baseName}.corrupt-${stamp}`));
    }
  } catch {
    try {
      fs.unlinkSync(dbPath);
    } catch {
      // Ignore unlink failure
    }
  }
  removeWalSidecars(dbPath);

  // Restore from the newest valid backup if one exists
  try {
    const backups = fs
      .readdirSync(dir)
      .filter((name) => name.startsWith(`${baseName}.backup-`))
      .sort()
      .reverse();

    for (const backup of backups) {
      const candidatePath = path.join(dir, backup);
      let checkDb: DatabaseSync | null = null;
      try {
        checkDb = new DatabaseSync(candidatePath, { readOnly: true });
        const result = checkDb.prepare('PRAGMA quick_check').get() as { quick_check?: string } | undefined;
        checkDb.close();
        checkDb = null;
        if (result?.quick_check === 'ok') {
          fs.copyFileSync(candidatePath, dbPath);
          return;
        }
      } catch {
        if (checkDb) {
          try {
            checkDb.close();
          } catch {
            // Ignore close error
          }
        }
      }
    }
  } catch {
    // Fall back to fresh DB creation & automatic seeding
  }
}

function openHealthyDb(dbPath: string): DatabaseSync {
  const tryOpen = (): DatabaseSync => {
    const candidate = new DatabaseSync(dbPath);
    try {
      candidate.exec('PRAGMA journal_mode = DELETE; PRAGMA synchronous = NORMAL; PRAGMA foreign_keys = ON;');
      const check = candidate.prepare('PRAGMA quick_check').get() as { quick_check?: string } | undefined;
      if (check?.quick_check !== 'ok') {
        throw new Error(`SQLite integrity check failed: ${check?.quick_check || 'unknown'}`);
      }
      return candidate;
    } catch (err) {
      try {
        candidate.close();
      } catch {
        // Ignore close error on malformed DB
      }
      throw err;
    }
  };

  try {
    return tryOpen();
  } catch (err) {
    console.warn(
      'HeritageHub SQLite database check failed; recovering from backup or re-seeding:',
      err instanceof Error ? err.message : String(err),
    );
    recoverCorruptDatabase(dbPath);
    return tryOpen();
  }
}

export function getDb(): DatabaseSync {
  if (dbInstance) return dbInstance;

  fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });
  fs.mkdirSync(path.resolve(process.cwd(), 'public/uploads'), { recursive: true });
  fs.mkdirSync(path.resolve(process.cwd(), 'data/private-uploads'), { recursive: true });

  const db = openHealthyDb(DB_PATH);
  db.exec(`
    PRAGMA journal_mode = DELETE;
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS accounts (
      id TEXT PRIMARY KEY,
      full_name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL CHECK(role IN ('USER', 'JOURNALIST', 'ADMIN')),
      bio_intro TEXT DEFAULT '',
      preferred_language TEXT NOT NULL DEFAULT 'en' CHECK(preferred_language IN ('en', 'kn', 'hi')),
      active INTEGER NOT NULL DEFAULT 1,
      session_version INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS security_credentials (
      account_id TEXT PRIMARY KEY REFERENCES accounts(id) ON DELETE CASCADE,
      question TEXT NOT NULL,
      answer_hash TEXT NOT NULL,
      failed_attempts INTEGER NOT NULL DEFAULT 0,
      locked_until INTEGER DEFAULT NULL
    );

    CREATE TABLE IF NOT EXISTS password_reset_tokens (
      token_hash TEXT PRIMARY KEY,
      account_id TEXT NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
      expires_at INTEGER NOT NULL,
      used INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS rate_limits (
      bucket_key TEXT PRIMARY KEY,
      attempts INTEGER NOT NULL DEFAULT 0,
      window_expires_at INTEGER NOT NULL,
      locked_until INTEGER DEFAULT NULL
    );

    CREATE TABLE IF NOT EXISTS districts (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      region TEXT NOT NULL,
      division TEXT NOT NULL,
      documented INTEGER NOT NULL DEFAULT 0,
      geo_boundary_note TEXT DEFAULT '',
      monument_name TEXT NOT NULL DEFAULT '',
      monument_location TEXT NOT NULL DEFAULT '',
      monument_lat REAL NOT NULL,
      monument_lng REAL NOT NULL,
      monument_image_key TEXT NOT NULL DEFAULT '',
      monument_description TEXT NOT NULL DEFAULT '',
      cultural_significance TEXT NOT NULL DEFAULT '',
      monument_attribution TEXT DEFAULT '',
      gallery_images_json TEXT NOT NULL DEFAULT '[]',
      description TEXT NOT NULL DEFAULT '',
      history TEXT NOT NULL DEFAULT '',
      festivals_json TEXT NOT NULL DEFAULT '[]',
      arts_json TEXT NOT NULL DEFAULT '[]',
      cuisine_json TEXT NOT NULL DEFAULT '[]',
      traditions_json TEXT NOT NULL DEFAULT '[]',
      heritage_sites_json TEXT NOT NULL DEFAULT '[]',
      images_json TEXT NOT NULL DEFAULT '[]',
      sources_json TEXT NOT NULL DEFAULT '[]',
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS categories (
      slug TEXT PRIMARY KEY,
      index_number TEXT NOT NULL,
      title TEXT NOT NULL,
      subtitle TEXT NOT NULL,
      description TEXT NOT NULL,
      image_key TEXT NOT NULL,
      alt_text TEXT NOT NULL,
      sort_order INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS monuments (
      id TEXT PRIMARY KEY,
      district_id TEXT NOT NULL,
      district_name TEXT NOT NULL,
      name TEXT NOT NULL,
      location TEXT NOT NULL,
      lat REAL NOT NULL,
      lng REAL NOT NULL,
      image_url TEXT NOT NULL,
      description TEXT NOT NULL,
      cultural_significance TEXT NOT NULL,
      attribution TEXT DEFAULT '',
      created_by TEXT DEFAULT 'archive',
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS cultural_records (
      id TEXT PRIMARY KEY,
      slug TEXT NOT NULL UNIQUE,
      title TEXT NOT NULL,
      category_slug TEXT NOT NULL,
      district TEXT NOT NULL,
      region TEXT NOT NULL,
      recognition_or_era TEXT NOT NULL,
      summary TEXT NOT NULL,
      description TEXT NOT NULL,
      verified_facts_json TEXT NOT NULL DEFAULT '[]',
      preservation_note TEXT NOT NULL DEFAULT '',
      image_key TEXT NOT NULL,
      alt_text TEXT NOT NULL,
      sources_json TEXT NOT NULL DEFAULT '[]',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS articles (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      slug TEXT NOT NULL UNIQUE,
      short_description TEXT NOT NULL,
      content TEXT NOT NULL,
      district_id TEXT NOT NULL,
      district_name TEXT NOT NULL,
      category_slug TEXT NOT NULL,
      cover_image_url TEXT NOT NULL,
      author_id TEXT NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
      author_name TEXT NOT NULL,
      status TEXT NOT NULL CHECK(status IN ('DRAFT', 'PENDING_REVIEW', 'APPROVED', 'REJECTED', 'PUBLISHED')),
      admin_feedback TEXT DEFAULT '',
      submitted_at TEXT DEFAULT NULL,
      reviewed_at TEXT DEFAULT NULL,
      published_at TEXT DEFAULT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS user_favorite_monuments (
      account_id TEXT NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
      monument_id TEXT NOT NULL,
      monument_name TEXT NOT NULL,
      district_id TEXT NOT NULL,
      district_name TEXT NOT NULL,
      image_url TEXT NOT NULL,
      created_at TEXT NOT NULL,
      PRIMARY KEY (account_id, monument_id)
    );

    CREATE TABLE IF NOT EXISTS user_favorite_districts (
      account_id TEXT NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
      district_id TEXT NOT NULL,
      district_name TEXT NOT NULL,
      region TEXT NOT NULL,
      image_url TEXT NOT NULL,
      created_at TEXT NOT NULL,
      PRIMARY KEY (account_id, district_id)
    );

    CREATE TABLE IF NOT EXISTS user_recent_views (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      account_id TEXT NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
      item_type TEXT NOT NULL CHECK(item_type IN ('monument', 'district', 'culture', 'article')),
      item_id TEXT NOT NULL,
      item_title TEXT NOT NULL,
      district_id TEXT DEFAULT '',
      image_url TEXT DEFAULT '',
      route_path TEXT NOT NULL,
      viewed_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS schema_meta (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS community_posts (
      id TEXT PRIMARY KEY,
      author_id TEXT DEFAULT NULL,
      author_name TEXT NOT NULL,
      author_avatar TEXT DEFAULT '',
      author_role TEXT NOT NULL DEFAULT 'USER',
      author_district TEXT DEFAULT '',
      author_bio TEXT DEFAULT '',
      is_seeded INTEGER NOT NULL DEFAULT 0,
      title TEXT DEFAULT '',
      content TEXT NOT NULL,
      district_id TEXT DEFAULT '',
      district_name TEXT DEFAULT '',
      category_slug TEXT DEFAULT 'general-heritage',
      image_url TEXT DEFAULT '',
      status TEXT NOT NULL DEFAULT 'ACTIVE' CHECK(status IN ('ACTIVE', 'REMOVED')),
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_community_posts_status_created
      ON community_posts (status, created_at DESC);

    CREATE TABLE IF NOT EXISTS community_likes (
      post_id TEXT NOT NULL REFERENCES community_posts(id) ON DELETE CASCADE,
      account_id TEXT NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
      created_at TEXT NOT NULL,
      PRIMARY KEY (post_id, account_id)
    );

    CREATE TABLE IF NOT EXISTS community_comments (
      id TEXT PRIMARY KEY,
      post_id TEXT NOT NULL REFERENCES community_posts(id) ON DELETE CASCADE,
      account_id TEXT NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
      author_name TEXT NOT NULL,
      author_avatar TEXT DEFAULT '',
      content TEXT NOT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_community_comments_post
      ON community_comments (post_id, created_at ASC);

    CREATE TABLE IF NOT EXISTS community_reports (
      id TEXT PRIMARY KEY,
      post_id TEXT NOT NULL REFERENCES community_posts(id) ON DELETE CASCADE,
      reporter_id TEXT NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
      reason TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'OPEN' CHECK(status IN ('OPEN', 'DISMISSED', 'ACTIONED')),
      admin_note TEXT DEFAULT '',
      created_at TEXT NOT NULL,
      resolved_at TEXT DEFAULT NULL
    );

    CREATE TABLE IF NOT EXISTS trip_itineraries (
      id TEXT PRIMARY KEY,
      account_id TEXT NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
      name TEXT NOT NULL,
      start_location TEXT NOT NULL DEFAULT '',
      start_date TEXT NOT NULL DEFAULT '',
      total_days INTEGER NOT NULL DEFAULT 1,
      notes TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_trip_itineraries_account
      ON trip_itineraries (account_id, updated_at DESC);

    CREATE TABLE IF NOT EXISTS trip_stops (
      id TEXT PRIMARY KEY,
      trip_id TEXT NOT NULL REFERENCES trip_itineraries(id) ON DELETE CASCADE,
      day_number INTEGER NOT NULL DEFAULT 1,
      sort_order INTEGER NOT NULL DEFAULT 0,
      destination_id TEXT NOT NULL,
      destination_name TEXT NOT NULL,
      district_id TEXT NOT NULL DEFAULT '',
      district_name TEXT NOT NULL DEFAULT '',
      category_label TEXT NOT NULL DEFAULT '',
      lat REAL DEFAULT NULL,
      lng REAL DEFAULT NULL,
      image_url TEXT DEFAULT '',
      notes TEXT NOT NULL DEFAULT '',
      user_time_estimate TEXT NOT NULL DEFAULT ''
    );

    CREATE INDEX IF NOT EXISTS idx_trip_stops_trip
      ON trip_stops (trip_id, day_number ASC, sort_order ASC);

    CREATE TABLE IF NOT EXISTS voices_submissions (
      id TEXT PRIMARY KEY,
      author_id TEXT DEFAULT NULL,
      author_name TEXT NOT NULL,
      author_avatar TEXT NOT NULL DEFAULT '',
      is_seeded INTEGER NOT NULL DEFAULT 0,
      title TEXT NOT NULL,
      story TEXT NOT NULL,
      district_id TEXT NOT NULL,
      district_name TEXT NOT NULL,
      category TEXT NOT NULL,
      image_url TEXT NOT NULL DEFAULT '',
      source_context TEXT NOT NULL DEFAULT 'Community-Submitted Oral & Local Heritage',
      status TEXT NOT NULL DEFAULT 'PENDING_REVIEW' CHECK(status IN ('PENDING_REVIEW', 'APPROVED', 'REJECTED')),
      admin_note TEXT NOT NULL DEFAULT '',
      reviewed_by TEXT DEFAULT NULL,
      reviewed_at TEXT DEFAULT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_voices_status_created
      ON voices_submissions (status, created_at DESC);

    CREATE TABLE IF NOT EXISTS voices_reports (
      id TEXT PRIMARY KEY,
      submission_id TEXT NOT NULL REFERENCES voices_submissions(id) ON DELETE CASCADE,
      reporter_id TEXT NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
      reason TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'OPEN' CHECK(status IN ('OPEN', 'DISMISSED', 'ACTIONED')),
      admin_note TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL,
      resolved_at TEXT DEFAULT NULL
    );

    CREATE TABLE IF NOT EXISTS user_visited_places (
      id TEXT PRIMARY KEY,
      account_id TEXT NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
      destination_key TEXT NOT NULL,
      destination_type TEXT NOT NULL CHECK(destination_type IN ('monument', 'district', 'culture', 'story')),
      destination_name TEXT NOT NULL,
      district_id TEXT NOT NULL,
      district_name TEXT NOT NULL,
      category_tag TEXT NOT NULL DEFAULT 'monument',
      visited_date TEXT NOT NULL DEFAULT '',
      personal_note TEXT NOT NULL DEFAULT '',
      photo_url TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      UNIQUE(account_id, destination_key)
    );

    CREATE INDEX IF NOT EXISTS idx_visited_places_account
      ON user_visited_places (account_id, created_at DESC);

    CREATE TABLE IF NOT EXISTS passport_profiles (
      account_id TEXT PRIMARY KEY REFERENCES accounts(id) ON DELETE CASCADE,
      is_public INTEGER NOT NULL DEFAULT 0,
      tagline TEXT NOT NULL DEFAULT '',
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS user_sessions (
      id TEXT PRIMARY KEY,
      account_id TEXT NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
      expires_at INTEGER NOT NULL,
      revoked INTEGER NOT NULL DEFAULT 0,
      user_agent TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_user_sessions_account
      ON user_sessions (account_id, revoked);

    CREATE TABLE IF NOT EXISTS private_media_files (
      filename TEXT PRIMARY KEY,
      owner_id TEXT NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
      purpose TEXT NOT NULL DEFAULT 'passport',
      mime_type TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_private_media_owner
      ON private_media_files (owner_id);

    CREATE TABLE IF NOT EXISTS security_audit_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      event_type TEXT NOT NULL,
      actor_id TEXT DEFAULT NULL,
      actor_role TEXT DEFAULT NULL,
      ip_address TEXT DEFAULT '',
      route_path TEXT DEFAULT '',
      outcome TEXT NOT NULL,
      detail TEXT DEFAULT '',
      created_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_security_audit_created
      ON security_audit_logs (created_at DESC);
  `);

  ensureAccountProfileColumns(db);
  seedInitialData(db);
  seedCommunityStarterPosts(db);
  seedVoicesStarterEntries(db);
  dbInstance = db;
  return db;
}

const ARCHIVE_SEED_VERSION = 'authentic-31-v3';
const COMMUNITY_SEED_VERSION = 'starter-v1';
const VOICES_SEED_VERSION = 'voices-starter-v1';

function ensureAccountProfileColumns(db: DatabaseSync): void {
  const columns = db.prepare('PRAGMA table_info(accounts)').all() as Array<{ name: string }>;
  const existing = new Set(columns.map((c) => c.name));
  if (!existing.has('avatar_url')) {
    db.exec("ALTER TABLE accounts ADD COLUMN avatar_url TEXT NOT NULL DEFAULT ''");
  }
  if (!existing.has('home_district')) {
    db.exec("ALTER TABLE accounts ADD COLUMN home_district TEXT NOT NULL DEFAULT ''");
  }
  if (!existing.has('interests_json')) {
    db.exec("ALTER TABLE accounts ADD COLUMN interests_json TEXT NOT NULL DEFAULT '[]'");
  }
  if (!existing.has('profile_public')) {
    db.exec('ALTER TABLE accounts ADD COLUMN profile_public INTEGER NOT NULL DEFAULT 0');
  }
}

function seedCommunityStarterPosts(db: DatabaseSync): void {
  const versionRow = db
    .prepare("SELECT value FROM schema_meta WHERE key = 'community_seed_version'")
    .get() as { value?: string } | undefined;
  if (versionRow?.value === COMMUNITY_SEED_VERSION) {
    return;
  }

  const existingCount = (db.prepare('SELECT COUNT(*) AS count FROM community_posts').get() as { count: number }).count;
  if (existingCount > 0) {
    db.prepare('INSERT OR REPLACE INTO schema_meta (key, value) VALUES (?, ?)').run(
      'community_seed_version',
      COMMUNITY_SEED_VERSION,
    );
    return;
  }

  const starterPosts = [
    {
      id: 'seed-post-hampi-chariot',
      author_id: 'seed-ananya-rao',
      author_name: 'Ananya Rao',
      author_avatar: '',
      author_role: 'JOURNALIST',
      author_district: 'Vijayanagara',
      author_bio: 'Architectural history researcher documenting Deccan temple stonework and granite carvings across northern Karnataka.',
      title: 'Morning light across the Vittala Temple Stone Chariot',
      content:
        'Arriving early along the Vittala bazaar colonnade lets you appreciate the finely carved granite wheels and Vijayanagara pavilion proportions before midday heat settles across the boulder landscape. Take a quiet moment to observe the musical pillars and the surrounding Tungabhadra valley.',
      district_id: 'vijayanagara',
      district_name: 'Vijayanagara',
      category_slug: 'historical-monuments',
      image_url: '/images/hero-hampi.jpg',
      created_at: '2026-02-14T06:30:00.000Z',
    },
    {
      id: 'seed-post-belur-star-plan',
      author_id: 'seed-raghavendra-kulkarni',
      author_name: 'Raghavendra Kulkarni',
      author_avatar: '',
      author_role: 'USER',
      author_district: 'Hassan',
      author_bio: 'Heritage traveller exploring Hoysala temple architecture, soapstone sculpture, and regional Malnad traditions.',
      title: 'Soapstone bracket figures at Chennakeshava Temple, Belur',
      content:
        'Every time I walk the stellate platform at Belur, a different detail in the madanika bracket figures stands out—from classical dance postures to miniature jewelry carved into chloritic schist. Pairing Belur with Halebidu in a single slow day makes for an unforgettable Hassan circuit.',
      district_id: 'hassan',
      district_name: 'Hassan',
      category_slug: 'temples-religious',
      image_url: '/images/belur-hoysala.jpg',
      created_at: '2026-02-18T10:15:00.000Z',
    },
    {
      id: 'seed-post-karavali-yakshagana',
      author_id: 'seed-meera-shetty',
      author_name: 'Meera Shetty',
      author_avatar: '',
      author_role: 'USER',
      author_district: 'Dakshina Kannada',
      author_bio: 'Cultural archivist and coastal Karnataka native passionate about Yakshagana, Kambala, and Karavali folk arts.',
      title: 'All-night Tenkuthittu Yakshagana bayalata in coastal Karnataka',
      content:
        'The rhythmic dialogue between the chende, maddale, and bhagavata singer transforms an open temple courtyard into a living epic stage. Watching the artists assemble their painted mukhavarnike and crowns backstage shows how much living craftsmanship goes into every performance.',
      district_id: 'dakshina-kannada',
      district_name: 'Dakshina Kannada',
      category_slug: 'folk-dance-music',
      image_url: '/images/yakshagana.jpg',
      created_at: '2026-02-22T17:45:00.000Z',
    },
    {
      id: 'seed-post-mysuru-dasara-craft',
      author_id: 'seed-vikram-gowda',
      author_name: 'Vikram Gowda',
      author_avatar: '',
      author_role: 'USER',
      author_district: 'Mysuru',
      author_bio: 'Curator of Old Mysore culinary traditions, silk weaving stories, and royal heritage walks.',
      title: 'Evening illumination and artisan alleys around Mysuru Palace',
      content:
        'Beyond the Indo-Saracenic domes of Amba Vilas Palace, walking through the historic markets nearby introduces you to Mysore silk looms, traditional rosewood inlay work, and warm plates of Mysore Pak straight from heritage sweet shops.',
      district_id: 'mysuru',
      district_name: 'Mysuru',
      category_slug: 'arts-handicrafts',
      image_url: '/images/mysore-palace.jpg',
      created_at: '2026-02-26T14:20:00.000Z',
    },
  ];

  const insert = db.prepare(`
    INSERT OR IGNORE INTO community_posts (
      id, author_id, author_name, author_avatar, author_role, author_district, author_bio,
      is_seeded, title, content, district_id, district_name, category_slug, image_url,
      status, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, 1, ?, ?, ?, ?, ?, ?, 'ACTIVE', ?, ?)
  `);

  db.exec('BEGIN IMMEDIATE');
  try {
    for (const p of starterPosts) {
      insert.run(
        p.id,
        p.author_id,
        p.author_name,
        p.author_avatar,
        p.author_role,
        p.author_district,
        p.author_bio,
        p.title,
        p.content,
        p.district_id,
        p.district_name,
        p.category_slug,
        p.image_url,
        p.created_at,
        p.created_at,
      );
    }
    db.prepare('INSERT OR REPLACE INTO schema_meta (key, value) VALUES (?, ?)').run(
      'community_seed_version',
      COMMUNITY_SEED_VERSION,
    );
    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }
}

function seedVoicesStarterEntries(db: DatabaseSync): void {
  const versionRow = db
    .prepare("SELECT value FROM schema_meta WHERE key = 'voices_seed_version'")
    .get() as { value?: string } | undefined;
  if (versionRow?.value === VOICES_SEED_VERSION) {
    return;
  }

  const existingCount = (
    db.prepare('SELECT COUNT(*) AS count FROM voices_submissions').get() as { count: number }
  ).count;
  if (existingCount > 0) {
    db.prepare('INSERT OR REPLACE INTO schema_meta (key, value) VALUES (?, ?)').run(
      'voices_seed_version',
      VOICES_SEED_VERSION,
    );
    return;
  }

  const starters = [
    {
      id: 'voice-seed-channapatna-artisan',
      author_name: 'Shankarappa Gowda (Recorded by HeritageHub Contributors)',
      title: 'Turning Ivory-Wood with Natural Lac in Channapatna',
      story:
        'In our family workshop off the old Bengaluru–Mysuru road, seasoned Aale Mara wood is shaped on a hand-guided lathe while beeswax, turmeric, kumkum, and indigo lac sticks melt gently from friction heat alone. Generations of artisans prefer plant dyes so children can safely hold every rattle and spinning top.',
      district_id: 'ramanagara',
      district_name: 'Ramanagara',
      category: 'artisan-interview',
      image_url: '/images/channapatna-toys.jpg',
      source_context: 'Community-Submitted Oral & Local Heritage (Starter Archival Example)',
      created_at: '2026-02-12T08:30:00.000Z',
    },
    {
      id: 'voice-seed-jolada-rotti',
      author_name: 'Savita Deshpande',
      title: 'Hand-Patted Jolada Rotti & Ennegayi from North Karnataka Kitchens',
      story:
        'Every harvest morning in Dharwad and Vijayapura, warm jowar dough is patted briskly on a wooden plank without a rolling pin until thin enough to blister over an iron tawa. Served beside stuffed brinjal ennegayi, roasted peanut chutney powder, and fresh curd, the meal carries generations of rural agrarian wisdom.',
      district_id: 'dharwad',
      district_name: 'Dharwad',
      category: 'traditional-recipe',
      image_url: '/images/jolada-rotti.jpg',
      source_context: 'Community-Submitted Oral & Local Heritage (Starter Archival Example)',
      created_at: '2026-02-17T09:10:00.000Z',
    },
    {
      id: 'voice-seed-sagara-chittara',
      author_name: 'Lakshmi Naik',
      title: 'Rice-Paste Chittara Wall Art of Malnad Weddings',
      story:
        'Women of the Deevaru community around Sagara paint intricate red-and-white geometric Chittara murals directly onto mud-plastered walls using ground rice paste, roasted rice charcoal, and red earth. Each motif—from wedding palanquins to forest birds—is passed down orally from mothers to daughters.',
      district_id: 'shivamogga',
      district_name: 'Shivamogga',
      category: 'traditional-art',
      image_url: '/images/sagara-chittara.jpg',
      source_context: 'Community-Submitted Oral & Local Heritage (Starter Archival Example)',
      created_at: '2026-02-21T11:45:00.000Z',
    },
    {
      id: 'voice-seed-kodagu-kailpodh',
      author_name: 'Bopanna Cariappa',
      title: 'Kailpodh Harvest Songs & Rain-Washed Hills of Kodagu',
      story:
        'After paddy transplantation finishes under heavy monsoon skies in Kodagu, households clean agricultural tools and traditional heirloom implements to honor the transition from sowing to celebration. Elders gather in ancestral ainmanes to share oral family histories and folk songs over kadambuttu and pandi curry.',
      district_id: 'kodagu',
      district_name: 'Kodagu',
      category: 'oral-history',
      image_url: '/images/raja-seat-kodagu.jpg',
      source_context: 'Community-Submitted Oral & Local Heritage (Starter Archival Example)',
      created_at: '2026-02-25T15:00:00.000Z',
    },
  ];

  const insert = db.prepare(`
    INSERT OR IGNORE INTO voices_submissions (
      id, author_id, author_name, author_avatar, is_seeded, title, story,
      district_id, district_name, category, image_url, source_context,
      status, admin_note, reviewed_by, reviewed_at, created_at, updated_at
    ) VALUES (?, NULL, ?, '', 1, ?, ?, ?, ?, ?, ?, ?, 'APPROVED', 'Starter community archival entry', 'system', ?, ?, ?)
  `);

  db.exec('BEGIN IMMEDIATE');
  try {
    for (const s of starters) {
      insert.run(
        s.id,
        s.author_name,
        s.title,
        s.story,
        s.district_id,
        s.district_name,
        s.category,
        s.image_url,
        s.source_context,
        s.created_at,
        s.created_at,
        s.created_at,
      );
    }
    db.prepare('INSERT OR REPLACE INTO schema_meta (key, value) VALUES (?, ?)').run(
      'voices_seed_version',
      VOICES_SEED_VERSION,
    );
    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }
}

function seedInitialData(db: DatabaseSync): void {
  const now = new Date().toISOString();

  const versionRow = db
    .prepare("SELECT value FROM schema_meta WHERE key = 'archive_seed_version'")
    .get() as { value?: string } | undefined;
  const districtCount = (db.prepare('SELECT COUNT(*) AS count FROM districts').get() as { count: number }).count;
  const categoryCount = (db.prepare('SELECT COUNT(*) AS count FROM categories').get() as { count: number }).count;
  const recordCount = (db.prepare('SELECT COUNT(*) AS count FROM cultural_records').get() as { count: number }).count;
  const demoCount = (
    db.prepare("SELECT COUNT(*) AS count FROM cultural_records WHERE id LIKE 'demo-%'").get() as {
      count: number;
    }
  ).count;

  const needsArchiveSync =
    versionRow?.value !== ARCHIVE_SEED_VERSION ||
    demoCount > 0 ||
    districtCount === 0 ||
    categoryCount === 0 ||
    recordCount === 0;

  if (!needsArchiveSync) {
    return;
  }

  const districtsPath = path.resolve(process.cwd(), 'public/data/districts.json');
  const categoriesPath = path.resolve(process.cwd(), 'public/data/cultural-categories.json');
  const recordsPath = path.resolve(process.cwd(), 'public/data/cultural-records.json');

  db.exec('BEGIN IMMEDIATE');
  try {
    if (fs.existsSync(districtsPath)) {
      const districts = JSON.parse(fs.readFileSync(districtsPath, 'utf8')) as Array<Record<string, unknown>>;
      db.exec('DELETE FROM districts');
      db.exec("DELETE FROM monuments WHERE created_by = 'archive'");

      const insertDistrict = db.prepare(`
        INSERT INTO districts (
          id, name, region, division, documented, geo_boundary_note,
          monument_name, monument_location, monument_lat, monument_lng, monument_image_key,
          monument_description, cultural_significance, monument_attribution,
          gallery_images_json, description, history,
          festivals_json, arts_json, cuisine_json, traditions_json, heritage_sites_json,
          images_json, sources_json, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `);

      const insertMonument = db.prepare(`
        INSERT INTO monuments (
          id, district_id, district_name, name, location, lat, lng,
          image_url, description, cultural_significance, attribution, created_by, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'archive', ?, ?)
      `);

      for (const d of districts) {
        const imgKey = String(d.monumentImageKey ?? '').trim();
        const imgUrl = !imgKey ? '' : imgKey.startsWith('/') ? imgKey : `/images/${imgKey}.jpg`;

        insertDistrict.run(
          String(d.id),
          String(d.name),
          String(d.region || ''),
          String(d.division || ''),
          d.documented ? 1 : 0,
          String(d.geoBoundaryNote || ''),
          String(d.monumentName || ''),
          String(d.monumentLocation || ''),
          Number(d.monumentLat || 14.5),
          Number(d.monumentLng || 75.8),
          imgKey,
          String(d.monumentDescription || ''),
          String(d.culturalSignificance || ''),
          String(d.monumentAttribution || ''),
          JSON.stringify(d.galleryImages || []),
          String(d.description || ''),
          String(d.history || ''),
          JSON.stringify(d.festivals || []),
          JSON.stringify(d.arts || []),
          JSON.stringify(d.cuisine || []),
          JSON.stringify(d.traditions || []),
          JSON.stringify(d.heritageSites || []),
          JSON.stringify(d.images || []),
          JSON.stringify(d.sources || []),
          now,
        );

        insertMonument.run(
          `mon-${String(d.id)}`,
          String(d.id),
          String(d.name),
          String(d.monumentName || d.name),
          String(d.monumentLocation || d.name),
          Number(d.monumentLat || 14.5),
          Number(d.monumentLng || 75.8),
          imgUrl,
          String(d.monumentDescription || d.description || ''),
          String(d.culturalSignificance || ''),
          String(d.monumentAttribution || ''),
          now,
          now,
        );
      }
    }

    if (fs.existsSync(categoriesPath)) {
      const categories = JSON.parse(fs.readFileSync(categoriesPath, 'utf8')) as Array<Record<string, unknown>>;
      db.exec('DELETE FROM categories');

      const insertCat = db.prepare(`
        INSERT INTO categories (slug, index_number, title, subtitle, description, image_key, alt_text, sort_order)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `);
      categories.forEach((c, idx) => {
        insertCat.run(
          String(c.slug),
          String(c.indexNumber || String(idx + 1).padStart(2, '0')),
          String(c.title),
          String(c.subtitle || ''),
          String(c.description || ''),
          String(c.imageKey ?? ''),
          String(c.altText || ''),
          idx + 1,
        );
      });
    }

    if (fs.existsSync(recordsPath)) {
      const records = JSON.parse(fs.readFileSync(recordsPath, 'utf8')) as Array<Record<string, unknown>>;
      db.exec('DELETE FROM cultural_records');

      const insertRec = db.prepare(`
        INSERT INTO cultural_records (
          id, slug, title, category_slug, district, region, recognition_or_era,
          summary, description, verified_facts_json, preservation_note,
          image_key, alt_text, sources_json, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `);
      for (const r of records) {
        insertRec.run(
          String(r.id),
          String(r.slug),
          String(r.title),
          String(r.categorySlug),
          String(r.district),
          String(r.region),
          String(r.recognitionOrEra || ''),
          String(r.summary || ''),
          String(r.description || ''),
          JSON.stringify(r.verifiedFacts || []),
          String(r.preservationNote || ''),
          String(r.imageKey ?? ''),
          String(r.altText || ''),
          JSON.stringify(r.sources || []),
          now,
        );
      }
    }

    db.prepare('INSERT OR REPLACE INTO schema_meta (key, value) VALUES (?, ?)').run(
      'archive_seed_version',
      ARCHIVE_SEED_VERSION,
    );
    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }
}

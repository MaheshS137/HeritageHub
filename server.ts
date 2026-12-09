import 'dotenv/config';
import path from 'node:path';
import express from 'express';
import cookieParser from 'cookie-parser';
import multer from 'multer';
import { createServer as createViteServer } from 'vite';
import { getDb } from './server/db.ts';
import {
  attachUser,
  corsMiddleware,
  getClientIp,
  logSecurityEvent,
  securityHeadersMiddleware,
  verifySameOrigin,
} from './server/security.ts';
import { authRouter } from './server/routes/auth.ts';
import { userRouter } from './server/routes/user.ts';
import { journalistRouter } from './server/routes/journalist.ts';
import { adminRouter } from './server/routes/admin.ts';
import { communityRouter } from './server/routes/community.ts';
import { tripsRouter } from './server/routes/trips.ts';
import { voicesRouter } from './server/routes/voices.ts';
import { passportRouter } from './server/routes/passport.ts';
import { platformRouter } from './server/routes/platform.ts';
import {
  mapCategoryRow,
  mapDistrictRow,
  mapRecordRow,
  publicRouter,
} from './server/routes/public.ts';
import { narrationRouter } from './server/routes/narration.ts';

const SENSITIVE_PATH_PATTERN =
  /(?:^|\/)(?:\.env(?:\..*)?|\.git(?:\/|$)|\.session_secret|heritagehub\.db(?:-[a-z]+|\.backup-[^/]*)?|private-uploads(?:\/|$)|backup-pre-completion(?:\/|$)|server(?:\/|$)|heritagehub-springboot(?:\/|$))|\.(?:db|db-wal|db-shm|sqlite|sqlite3|sql|bak|pem|key|env)$/i;

async function startServer() {
  // Initialize SQLite database & seed verified Karnataka datasets
  const db = getDb();

  const app = express();
  const PORT = Number(process.env.PORT || 3000);
  const isProd = process.env.NODE_ENV === 'production';

  app.disable('x-powered-by');
  app.set('trust proxy', 1);

  // Global security headers (CSP, nosniff, Referrer-Policy, Permissions-Policy, HSTS on HTTPS)
  app.use(securityHeadersMiddleware);

  // Block direct HTTP access to SQLite database files, backups, private uploads, .env, and backend code
  app.use((req, res, next) => {
    let decodedPath = req.path;
    try {
      decodedPath = decodeURIComponent(req.path);
    } catch {
      res.status(400).json({ error: 'Malformed request path.' });
      return;
    }

    if (decodedPath.includes('..') || SENSITIVE_PATH_PATTERN.test(decodedPath)) {
      logSecurityEvent({
        eventType: 'SENSITIVE_PATH_BLOCKED',
        ipAddress: getClientIp(req),
        routePath: decodedPath,
        outcome: 'BLOCKED',
        detail: 'Blocked direct HTTP access to restricted server/database path',
      });
      res.status(403).json({ error: 'Access to restricted server resources is forbidden.' });
      return;
    }
    next();
  });

  // Strict request body size caps (file uploads are separately capped at 5 MB in Multer)
  app.use(express.json({ limit: '1mb' }));
  app.use(express.urlencoded({ extended: true, limit: '256kb' }));
  app.use(cookieParser());

  // Explicit CORS allowlist, CSRF same-origin enforcement, and UTF-8 JSON headers for API routes
  app.use('/api', corsMiddleware, verifySameOrigin, (_req, res, next) => {
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader('Cache-Control', 'no-store');
    next();
  });

  app.use(attachUser);

  // Public uploaded media files served strictly as non-executable content with nosniff + dotfiles denied
  app.use(
    '/uploads',
    express.static(path.resolve(process.cwd(), 'public/uploads'), {
      dotfiles: 'deny',
      index: false,
      setHeaders: (res) => {
        res.setHeader('X-Content-Type-Options', 'nosniff');
        res.setHeader('Content-Security-Policy', "default-src 'none'; sandbox");
        res.setHeader('Cache-Control', 'public, max-age=86400');
      },
    }),
  );

  // API Routes
  app.use('/api/auth', authRouter);
  app.use('/api/user', userRouter);
  app.use('/api/journalist', journalistRouter);
  app.use('/api/admin', adminRouter);
  app.use('/api/heritage/narration', narrationRouter);
  app.use('/api/heritage', publicRouter);
  app.use('/api/community', communityRouter);
  app.use('/api/trips', tripsRouter);
  app.use('/api/voices', voicesRouter);
  app.use('/api/passport', passportRouter);
  app.use('/api/platform', platformRouter);

  // Serve dynamic SQLite-backed public archive JSON endpoints
  app.get('/data/districts.json', (_req, res) => {
    const rows = db.prepare('SELECT * FROM districts ORDER BY name ASC').all() as Array<Record<string, unknown>>;
    res.json(rows.map(mapDistrictRow));
  });

  app.get('/data/cultural-categories.json', (_req, res) => {
    const rows = db.prepare('SELECT * FROM categories ORDER BY sort_order ASC, title ASC').all() as Array<
      Record<string, unknown>
    >;
    res.json(rows.map(mapCategoryRow));
  });

  app.get('/data/cultural-records.json', (_req, res) => {
    const rows = db.prepare('SELECT * FROM cultural_records ORDER BY created_at ASC').all() as Array<
      Record<string, unknown>
    >;
    res.json(rows.map(mapRecordRow));
  });

  // Safe error handler: never expose stack traces, SQL errors, or internal paths
  app.use(
    (err: Error, req: express.Request, res: express.Response, next: express.NextFunction) => {
      if (res.headersSent) {
        next(err);
        return;
      }

      if (err instanceof multer.MulterError) {
        const msg =
          err.code === 'LIMIT_FILE_SIZE'
            ? 'Uploaded file exceeds the 5 MB limit.'
            : 'Invalid file upload request.';
        res.status(400).json({ error: msg });
        return;
      }

      if ('type' in err && (err as { type?: string }).type === 'entity.too.large') {
        res.status(413).json({ error: 'Request payload is too large.' });
        return;
      }

      if (err instanceof SyntaxError && 'body' in err) {
        res.status(400).json({ error: 'Malformed JSON request body.' });
        return;
      }

      logSecurityEvent({
        eventType: 'SERVER_ERROR',
        ipAddress: getClientIp(req),
        routePath: req.originalUrl || req.path,
        outcome: 'BLOCKED',
        detail: isProd ? 'Unhandled server error' : String(err.name || 'Error'),
      });
      res.status(500).json({ error: 'An unexpected server error occurred. Please try again.' });
    },
  );

  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir, { dotfiles: 'deny' }));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`HeritageHub server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start HeritageHub server:', err instanceof Error ? err.message : 'Startup failure');
  process.exit(1);
});

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import Fastify from 'fastify';
import cors from '@fastify/cors';
import fastifyStatic from '@fastify/static';
import { attachUser, requireAuth } from './auth.js';
import { loadConfig } from './config.js';
import { getPool } from './db/pool.js';
import { ensureBootstrapAdmin, migratePlaintextTotpSecrets } from './db/bootstrap.js';
import { registerFrameworkRoutes } from './routes/framework.js';
import { registerQuestionRoutes } from './routes/questions.js';
import { registerAssessmentRoutes } from './routes/assessments.js';
import { registerRatingRoutes } from './routes/ratings.js';
import { registerReportRoutes } from './routes/reports.js';
import { registerDashboardRoutes } from './routes/dashboards.js';
import { registerExportRoutes } from './routes/exports.js';
import { registerAiRoutes } from './routes/ai.js';
import { registerGovernanceRoutes } from './routes/governance.js';
import { registerUserAdminRoutes } from './routes/users.js';
import { registerAuthRoutes } from './routes/authRoutes.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export async function buildApp() {
  const config = loadConfig();
  await ensureBootstrapAdmin(config);
  await migratePlaintextTotpSecrets(config.TOTP_ENCRYPTION_KEY);
  const redactPaths = Array.from(
    new Set([
      `req.headers["${config.TRUSTED_PROXY_SECRET_HEADER.toLowerCase()}"]`,
      `req.headers["${config.TRUSTED_PROXY_EMAIL_HEADER.toLowerCase()}"]`,
      'req.headers["x-auth-proxy-secret"]',
      'req.headers["x-auth-email"]',
      'req.headers.cookie',
      'req.headers.authorization'
    ])
  );
  const app = Fastify({
    bodyLimit: 1048576,
    logger: {
      redact: {
        paths: redactPaths,
        censor: '[REDACTED]'
      }
    }
  });

  app.setErrorHandler((err, request, reply) => {
    request.log.error(err);
    const statusCode = (err as { statusCode?: number }).statusCode ?? 500;
    if (statusCode >= 500) {
      return reply.code(500).send({ error: 'An internal server error occurred.' });
    }
    const message = err instanceof Error ? err.message : 'Bad request.';
    return reply.code(statusCode).send({ error: message });
  });

  const allowedOrigins = new Set(
    (config.CORS_ALLOWED_ORIGINS || '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
  );
  await app.register(cors, {
    origin: (origin, cb) => {
      if (!origin || allowedOrigins.size === 0) {
        cb(null, false);
        return;
      }
      cb(null, allowedOrigins.has(origin));
    },
    credentials: allowedOrigins.size > 0
  });

  // Security headers and lightweight in-memory rate limiting
  const rateBuckets = new Map<string, { count: number; resetAt: number }>();
  app.addHook('onRequest', async (request, reply) => {
    reply.header('X-Content-Type-Options', 'nosniff');
    reply.header('X-Frame-Options', 'DENY');
    reply.header('Referrer-Policy', 'no-referrer');
    reply.header('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
    reply.header(
      'Content-Security-Policy',
      "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'self'; frame-ancestors 'none'; base-uri 'self'; form-action 'self'"
    );
    if (config.COOKIE_SECURE || request.headers['x-forwarded-proto'] === 'https') {
      reply.header('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
    }

    let normalizedPath: string;
    try {
      normalizedPath = decodeURIComponent(request.url.split('?')[0]).replace(/\/+/g, '/').toLowerCase();
    } catch {
      return reply.code(400).send({ error: 'Malformed request URL.' });
    }

    if (normalizedPath.startsWith('/api/')) {
      reply.header('Cache-Control', 'no-store');
      const isAuth =
        normalizedPath === '/api/auth/login' ||
        normalizedPath === '/api/auth/2fa/verify' ||
        normalizedPath === '/api/auth/passkey/login-options' ||
        normalizedPath === '/api/auth/passkey/login-verify';
      const isHeavy = normalizedPath.startsWith('/api/ai/') || normalizedPath.startsWith('/api/exports/');
      const limit = isAuth ? 15 : isHeavy ? 30 : 200;
      const bucketType = isAuth ? 'auth' : isHeavy ? 'heavy' : 'api';
      const key = `${request.ip}:${bucketType}`;
      const now = Date.now();
      if (rateBuckets.size > 10_000) {
        for (const [k, b] of rateBuckets.entries()) {
          if (now > b.resetAt) rateBuckets.delete(k);
        }
      }
      const bucket = rateBuckets.get(key);
      if (!bucket || now > bucket.resetAt) {
        rateBuckets.set(key, { count: 1, resetAt: now + 60_000 });
      } else {
        bucket.count++;
        if (bucket.count > limit) {
          return reply.code(429).send({ error: 'Rate limit exceeded. Please try again shortly.' });
        }
      }
    }

    await attachUser(request, config);

    if (request.currentUser?.mustChangePassword && normalizedPath.startsWith('/api/')) {
      const allowedPaths = new Set([
        '/api/health',
        '/api/me',
        '/api/auth/logout',
        '/api/auth/change-password',
        '/api/auth/login',
        '/api/auth/2fa/verify'
      ]);
      if (!allowedPaths.has(normalizedPath)) {
        return reply.code(403).send({
          error: 'You must change your password before accessing other endpoints.',
          code: 'MUST_CHANGE_PASSWORD'
        });
      }
    }
  });

  app.get('/api/health', async () => {
    const pool = getPool();
    await pool.query('SELECT 1');
    return { status: 'ok' };
  });

  app.get('/api/me', async (request, reply) => {
    if (!requireAuth(request, reply)) return;
    return { user: request.currentUser };
  });

  if (config.AUTH_MODE === 'dev') {
    app.get('/api/dev/users', async (_request, reply) => {
      const pool = getPool();
      const res = await pool.query<{
        id: string;
        email: string;
        display_name: string;
        department_function: string;
      }>(
        `SELECT id, email, display_name, department_function
         FROM users
         WHERE is_active = TRUE
         ORDER BY display_name ASC`
      );
      const rolesRes = await pool.query<{ user_id: string; access_role: string }>(
        'SELECT user_id, access_role FROM user_access_roles'
      );
      const rolesByUser = new Map<string, string[]>();
      for (const r of rolesRes.rows) {
        const list = rolesByUser.get(r.user_id) || [];
        list.push(r.access_role);
        rolesByUser.set(r.user_id, list);
      }

      return {
        users: res.rows.map((u) => ({
          id: u.id,
          email: u.email,
          displayName: u.display_name,
          departmentFunction: u.department_function,
          accessRoles: rolesByUser.get(u.id) || []
        }))
      };
    });
  }

  await registerFrameworkRoutes(app);
  await registerQuestionRoutes(app);
  await registerAssessmentRoutes(app);
  await registerRatingRoutes(app);
  await registerReportRoutes(app);
  await registerDashboardRoutes(app);
  await registerExportRoutes(app);
  await registerAiRoutes(app);
  await registerGovernanceRoutes(app);
  await registerUserAdminRoutes(app, config);
  await registerAuthRoutes(app, config);

  // Serve compiled React static assets in production
  const webDistDir = path.resolve(__dirname, '../../web/dist');
  if (fs.existsSync(webDistDir)) {
    await app.register(fastifyStatic, {
      root: webDistDir,
      prefix: '/'
    });
    app.setNotFoundHandler((request, reply) => {
      if (request.url.startsWith('/api/')) {
        return reply.code(404).send({ error: 'API route not found.' });
      }
      return reply.sendFile('index.html');
    });
  }

  return app;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const cfg = loadConfig();
  buildApp()
    .then((app) => app.listen({ port: cfg.PORT, host: '0.0.0.0' }))
    .catch((err) => {
      console.error(err);
      process.exit(1);
    });
}

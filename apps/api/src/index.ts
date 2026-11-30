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
    logger: {
      redact: {
        paths: redactPaths,
        censor: '[REDACTED]'
      }
    }
  });

  await app.register(cors, {
    origin: true,
    credentials: true
  });

  // Security headers and lightweight in-memory rate limiting
  const rateBuckets = new Map<string, { count: number; resetAt: number }>();
  app.addHook('onRequest', async (request, reply) => {
    reply.header('X-Content-Type-Options', 'nosniff');
    reply.header('X-Frame-Options', 'DENY');
    reply.header('Referrer-Policy', 'no-referrer');

    if (request.url.startsWith('/api/')) {
      const isHeavy = request.url.startsWith('/api/ai/') || request.url.startsWith('/api/exports/');
      const limit = isHeavy ? 30 : 200;
      const key = `${request.ip}:${isHeavy ? 'heavy' : 'api'}`;
      const now = Date.now();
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

    if (request.currentUser?.mustChangePassword && request.url.startsWith('/api/')) {
      const reqPath = request.url.split('?')[0];
      const allowedPaths = new Set([
        '/api/health',
        '/api/me',
        '/api/auth/logout',
        '/api/auth/change-password',
        '/api/auth/login',
        '/api/auth/2fa/verify'
      ]);
      if (!allowedPaths.has(reqPath)) {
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

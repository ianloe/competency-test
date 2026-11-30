import { z } from 'zod';

const emptyToUndefined = (v: unknown) => (typeof v === 'string' && v.trim() === '' ? undefined : v);

const ConfigSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().min(1).max(65535).default(3000),
  DATABASE_URL: z
    .string()
    .min(1)
    .default('postgresql://competency:competency_dev_password@localhost:5432/competency'),
  EXPORT_STORAGE_DIR: z.string().min(1).default('./data/exports'),
  AUTH_MODE: z.enum(['password', 'proxy', 'dev']).default('password'),
  TRUSTED_PROXY_EMAIL_HEADER: z.string().min(1).default('x-auth-email'),
  TRUSTED_PROXY_NAME_HEADER: z.string().min(1).default('x-auth-name'),
  TRUSTED_PROXY_SECRET_HEADER: z.string().min(1).default('x-auth-proxy-secret'),
  TRUSTED_PROXY_SECRET: z.preprocess(emptyToUndefined, z.string().optional()),
  ALLOW_LOCAL_LOGIN: z
    .enum(['true', 'false'])
    .optional()
    .transform((v) => v === 'true'),
  COOKIE_SECURE: z
    .enum(['true', 'false'])
    .optional()
    .transform((v) => v === 'true'),
  OPENROUTER_API_KEY: z.string().optional().default(''),
  OPENROUTER_MODEL: z.string().optional().default(''),
  OPENROUTER_SITE_URL: z.string().optional().default('http://localhost:3100'),
  OPENROUTER_APP_NAME: z.string().optional().default('D&T Competency Assessment Platform'),
  DEFAULT_RETENTION_DAYS: z.coerce.number().int().min(1).default(730),
  SEED_DEMO_DATA: z
    .enum(['true', 'false'])
    .optional()
    .transform((v) => v === 'true'),
  SEED_DEMO_PASSWORD: z.preprocess(emptyToUndefined, z.string().optional()),
  BOOTSTRAP_ADMIN_EMAIL: z.preprocess(emptyToUndefined, z.string().email().optional()),
  BOOTSTRAP_ADMIN_PASSWORD: z.preprocess(emptyToUndefined, z.string().min(12).optional()),
  QUESTION_BANK_DIR: z.preprocess(emptyToUndefined, z.string().optional()),
  TOTP_ENCRYPTION_KEY: z.preprocess(emptyToUndefined, z.string().min(32).optional()),
  CORS_ALLOWED_ORIGINS: z.preprocess(emptyToUndefined, z.string().optional()),
  WEBAUTHN_RP_ID: z.preprocess(emptyToUndefined, z.string().optional()),
  WEBAUTHN_ORIGIN: z.preprocess(emptyToUndefined, z.string().optional())
});

export type AppConfig = z.infer<typeof ConfigSchema>;

export function loadConfig(env: Record<string, string | undefined> = process.env): AppConfig {
  const parsed = ConfigSchema.safeParse(env);
  if (!parsed.success) {
    throw new Error(`Invalid environment configuration: ${JSON.stringify(parsed.error.flatten().fieldErrors)}`);
  }

  const cfg = parsed.data;
  if (cfg.NODE_ENV === 'production' && cfg.AUTH_MODE === 'dev') {
    throw new Error('Fatal: AUTH_MODE=dev is forbidden when NODE_ENV=production.');
  }
  if (cfg.AUTH_MODE === 'proxy' && (!cfg.TRUSTED_PROXY_SECRET || cfg.TRUSTED_PROXY_SECRET.length < 32)) {
    throw new Error('Fatal: TRUSTED_PROXY_SECRET (minimum 32 characters) is required when AUTH_MODE=proxy.');
  }
  if (cfg.NODE_ENV === 'production' && (!cfg.TOTP_ENCRYPTION_KEY || cfg.TOTP_ENCRYPTION_KEY.length < 32)) {
    throw new Error('Fatal: TOTP_ENCRYPTION_KEY (minimum 32 characters) is required when NODE_ENV=production.');
  }

  return cfg;
}

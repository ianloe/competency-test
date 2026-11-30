<p align="center">
  <img src="apps/web/public/logo.png" alt="Tactics Solutions Competency Test" width="380" />
</p>

# Digital & Technology Competency Assessment Platform

Self-hosted via Docker Compose (Node.js 22, TypeScript, Fastify 5, React 19, PostgreSQL 16).

## Quick Start (Docker Compose)

1. Copy `.env.example` to `.env` and configure the required security variables:
   - `AUTH_MODE`: `password` (default) or `proxy` (behind a trusted reverse proxy). `dev` is forbidden when `NODE_ENV=production`.
   - `BOOTSTRAP_ADMIN_EMAIL` and `BOOTSTRAP_ADMIN_PASSWORD` (minimum 12 characters): creates the initial administrator on first start, flagged `must_change_password` until signed in and updated.
   - `TOTP_ENCRYPTION_KEY` (minimum 32 characters): AES-256-GCM key used to encrypt TOTP secrets at rest.
   - `TRUSTED_PROXY_SECRET` (minimum 32 characters, required when `AUTH_MODE=proxy`): shared secret verified against `TRUSTED_PROXY_SECRET_HEADER`.
   - `QUESTION_BANK_DIR` (optional): path to a private directory of question bank JSON files. When omitted, only harmless sample questions are seeded.
   - `CORS_ALLOWED_ORIGINS` (optional): comma-separated allowlist for cross-origin requests.
2. Start the stack:
   ```bash
   docker compose up -d --build
   ```
3. Open `http://127.0.0.1:3100` (override `HOST_PORT` in `.env` if needed). In production, place a TLS-terminating reverse proxy in front of the bound loopback port.

On startup, the container runs database migrations (`001` through `008`) and seeds reference framework data (competencies, roles, indicators, and sample or private-bank draft questions). No demo users are seeded in production; demo accounts are only created when `SEED_DEMO_DATA=true` and `SEED_DEMO_PASSWORD` are set in a non-production environment.

## Loading the Question Bank (New Installs)

To keep assessment answers out of the public source repository, only a harmless sample question is included in the codebase. On a new installation, load your private question bank using either method below:

### Option A: Seed from `QUESTION_BANK_DIR` on startup
1. Place your question bank `.json` files in a private directory outside git (for example `./.private-question-bank/`). Each `.json` file should follow this structure:
   ```json
   {
     "label": "Core",
     "roleSlug": null,
     "questions": [
       {
         "tier": "core",
         "roleSlug": null,
         "competencySlug": "ai-genai-fundamentals",
         "level": 1,
         "type": "single_best",
         "stem": "Question text...",
         "options": [
           { "id": "a", "text": "Option A" },
           { "id": "b", "text": "Option B" }
         ],
         "correctAnswer": { "optionIds": ["a"] },
         "rationale": "Explanation...",
         "sourceReference": "Reference"
       }
     ]
   }
   ```
   Use `"roleSlug": "<role-slug>"` and `"tier": "vertical"` for role-specific vertical questions.
2. Mount the directory into the `app` service in `docker-compose.yml` (under `volumes:`):
   ```yaml
   volumes:
     - exports_data:/app/data/exports
     - ./.private-question-bank:/app/question-bank:ro
   ```
3. Set `QUESTION_BANK_DIR=/app/question-bank` in `.env` and start the stack (`docker compose up -d --build`). Seeding inserts draft questions for any tier/role that does not yet have questions in the database.

### Option B: Import via the Question Bank UI
1. Sign in as an `admin` or `sme_reviewer` and open the **Question Bank** tab.
2. Use the JSON or CSV import tool to upload questions as `draft` items.
3. Have a different `sme_reviewer` or `admin` review and approve the imported questions (authors cannot approve their own questions).

## Local Development & Testing

- **Build all workspaces:** `npm run build`
- **Run unit and integration tests:** `npm test` (requires PostgreSQL 16; integration tests use `TEST_DATABASE_URL` and run sequentially with `--fileParallelism=false`)
- **Audit production dependencies:** `npm audit --omit=dev`

## Additional Documentation

- [Deployment Guide](docs/DEPLOYMENT_GUIDE.md)
- [Assumptions](ASSUMPTIONS.md)

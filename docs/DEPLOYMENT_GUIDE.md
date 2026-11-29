# Deployment Guide (Self-Hosted Docker Compose)

## 1. Prerequisites
- Docker Engine 24+ and Docker Compose v2+
- A reverse proxy (such as Caddy, Nginx or Traefik) terminating TLS in production

## 2. Configuration
1. Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```
2. Update production settings in `.env`:
   - `AUTH_MODE=proxy` (behind your corporate SSO reverse proxy injecting `X-Auth-Email`)
   - `OPENROUTER_API_KEY` (optional; leave blank if AI features are not enabled)
   - `OPENROUTER_MODEL` (optional default model ID)
   - `HOST_PORT` (default `3100`)

## 3. Running with Docker Compose
```bash
docker compose up -d --build
```
On startup, the `app` container automatically runs PostgreSQL migrations and idempotent framework/question seeding, then serves both the API and compiled React UI.

## 4. Backups & Persistence
- **PostgreSQL:** Back up the `pgdata` volume regularly using `pg_dump`.
- **Exports:** Generated A4 PDF and CSV files are stored in the `exports_data` volume (`/app/data/exports`).

## 5. Security Checklist
- Never run `AUTH_MODE=dev` in production.
- Ensure your reverse proxy strips any client-supplied `X-Auth-Email` headers before injecting the verified corporate identity header.
- Keep `OPENROUTER_API_KEY` solely in server environment variables.

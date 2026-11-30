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

## 5. Reverse Proxy Example (Nginx)
When `AUTH_MODE=proxy`, always strip any client-supplied identity and proxy secret headers before injecting your verified corporate identity and `TRUSTED_PROXY_SECRET` (minimum 32 characters):

```nginx
location / {
  proxy_pass http://127.0.0.1:3100;
  proxy_set_header Host $host;
  proxy_set_header X-Forwarded-Proto $scheme;

  # Strip untrusted client headers
  proxy_set_header X-Auth-Email "";
  proxy_set_header X-Auth-Proxy-Secret "";

  # Inject authenticated user email and shared proxy secret
  proxy_set_header X-Auth-Email $remote_user;
  proxy_set_header X-Auth-Proxy-Secret "replace-with-32-plus-char-random-secret";
}
```

## 6. Security Checklist
- Never run `AUTH_MODE=dev` in production.
- In `AUTH_MODE=proxy`, set `TRUSTED_PROXY_SECRET` to at least 32 random characters and ensure your reverse proxy strips any client-supplied `X-Auth-Email` and `X-Auth-Proxy-Secret` headers before injecting verified values.
- Keep `OPENROUTER_API_KEY` solely in server environment variables.

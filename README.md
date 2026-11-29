<p align="center">
  <img src="apps/web/public/logo.png" alt="Tactics Solutions Competency Test" width="380" />
</p>

# Digital & Technology Competency Assessment Platform

Self-hosted via Docker Compose (Node.js, TypeScript, React, PostgreSQL 16).

## Quick Start (Docker Compose)

1. Copy `.env.example` to `.env` if you wish to customise settings.
2. Start the stack:
   ```bash
   docker compose up -d --build
   ```
3. Open `http://localhost:3100` in your browser (override `HOST_PORT` in `.env` if needed).

The container automatically runs database migrations and seeds the initial competency framework and fictitious local-development users.

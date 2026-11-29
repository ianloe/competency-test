# Architectural & Design Assumptions

This document records the assumptions made where requirements allowed design discretion or where self-hosting via Docker Compose replaces cloud-specific services.

## 1. Self-Hosting Architecture (Docker Compose)
- **Runtime & Hosting:** Replaced Cloudflare Workers with a Node.js (TypeScript) Fastify application that serves both the REST API (`/api/*`) and the compiled React static frontend.
- **Database:** Replaced Cloudflare D1 with PostgreSQL 16 (`postgres:16-alpine`) in Docker Compose, using versioned SQL migrations.
- **Export Storage:** Replaced Cloudflare R2 with a persistent Docker volume (`/app/data/exports`) for generated A4 PDF, CSV, and PDPA export files, served through authenticated, permission-checked API routes.
- **Authentication:** Supports corporate SSO via standard OIDC / reverse-proxy identity headers (`X-Auth-Email`, `X-Auth-Name`, or OIDC JWT) in production, plus a strictly local-development-only mode (`AUTH_MODE=dev`) with fictitious test users.

## 2. Assessment & Scoring Rules
- **Secondary Roles:** Staff with an assigned secondary role sit a full 30-question + 2-written-scenario vertical assessment for their secondary role in addition to their primary role and Core assessment.
- **Partial Credit (Multiple Select):** Score = `max(0, (correctSelections - incorrectSelections) / totalCorrectOptions)`. Selecting all options yields `0` or less, floored at `0`.
- **Partial Credit (Ordering of Steps):** Score = proportion of items placed in the exact correct position (`exactMatches / totalItems`).
- **Three Signals & Gap Calculation:** Knowledge Test, Self-Rating, and Manager Rating are never silently merged. Gap (`target_level - assessed_level`) uses the Knowledge Test assessed level (0 to 3), or the Manager + Reviewer validated Level 4 where awarded. Self and Manager ratings are displayed alongside as separate columns with divergence flags where any two signals differ by 2 or more levels.

## 3. Access Control & PDPA
- **Multiple Platform Roles:** A user may hold multiple access roles simultaneously (for example, `manager` and `sme_reviewer`, or `admin` and `staff`), enforced server-side.
- **PDPA Deletion:** When a user's personal data is deleted under PDPA, personally identifiable fields (name, email, staff code, written responses, evidence notes, comments) are erased or irreversibly anonymised, while non-identifying aggregate numerical scores and anonymised audit records are retained for organisational reporting integrity.
- **Small-Group Suppression:** Aggregated team and organisation views suppress any group with fewer than 5 people (`n < 5`).

## 4. AI Features (OpenRouter)
- **Model Configuration:** No default OpenRouter model ID is hardcoded; administrators configure `OPENROUTER_MODEL` via environment variables or the admin settings screen. Provider routing requests zero data retention / no training where supported by OpenRouter.
- **Graceful Degradation:** All core assessment, rating, reporting, and export workflows operate normally if `OPENROUTER_API_KEY` is unset or the OpenRouter API is unavailable.

## 5. Language & Style
- British English is used throughout the interface, competency framework, question bank, and reports.
- Em dashes are not used anywhere in the application or documentation.

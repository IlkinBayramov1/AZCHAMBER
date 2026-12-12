# AZ Chamber — Backend

Backend API service for AZ Chamber (`../front`).

## Structure

- `config/` — Environment, database, and app configuration
- `core/` — Core infrastructure and base abstractions
- `cron/` — Scheduled jobs
- `fonts/` — Fonts for PDF/document generation
- `i18n/` — Backend localization (`en`, `az`, `ru`)
- `middlewares/` — Auth, validation, error handling
- `modules/` — Domain modules (`auth`, `members`, `services`, `events`, `forms`, `countries`)
- `monitoring/` — Health checks, logging, metrics
- `prisma/` — Prisma schema and migrations
- `public/` — Public static assets
- `routes/` — API route definitions
- `scripts/` — One-off maintenance and seed scripts
- `services/` — Shared business/external services (email, storage, etc.)
- `templates/` — Email and document templates
- `uploads/` — Uploaded files
- `utils/` — Helper utilities
- `webhooks/` — Incoming/outgoing webhook handlers
- `archives/` — Archived exports or backups

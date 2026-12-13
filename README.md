# OJT DTR System

OJT Management Platform for MPDO Angat - Daily Time Record (DTR) System, attendance tracking, and offline-first mobile support.

## Tech Stack

- **Web:** React + Vite + TypeScript
- **Mobile:** React Native + Expo + TypeScript
- **Backend:** Node.js + Express + TypeScript
- **Database:** PostgreSQL
- **ORM:** Prisma
- **Validation:** Zod
- **Monorepo:** npm workspaces

## Project Structure

```
apps/
  web/                 # React web application
  mobile/              # React Native Expo app
server/                # Express backend
packages/              # Shared packages
  shared-types/
  business-rules/
  api-contracts/
docs/                  # Documentation
```

## Development

```bash
npm install
npm run dev
```

## Database Setup

Prisma migrations require the `btree_gist` PostgreSQL extension (used by the `attendance_records` overlap EXCLUDE constraint). `prisma migrate deploy` does **not** install extensions automatically — provision it once per database before running migrations:

```sql
CREATE EXTENSION IF NOT EXISTS btree_gist;
```

Extension installation requires an appropriately privileged PostgreSQL administrator (e.g. a superuser or a role granted `CREATE` on the database). The application database role does not need — and should not be granted — superuser privileges; extension provisioning and normal application database access are separate responsibilities. Repeat this step for every new database environment.

Verify the extension is installed:

```sql
SELECT extname, extversion
FROM pg_extension
WHERE extname = 'btree_gist';
```

Expected result: one row with `extname = btree_gist` and a version (e.g. `1.8`). If no row is returned, run `CREATE EXTENSION` above as an administrator before proceeding with `npm run db:migrate`.

## Documentation

See Notion for canonical project documentation:
- OJT Cheatsheet
- DTR System
- Developer Handoff & Setup Guide

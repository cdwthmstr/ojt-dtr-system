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

## Documentation

See Notion for canonical project documentation:
- OJT Cheatsheet
- DTR System
- Developer Handoff & Setup Guide

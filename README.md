# Donations - TDH

A Next.js 16 application for a donations-focused organization website with:

- Public pages (home, about, services, campaigns, blog, contact, donate)
- Contact and project-interest submissions
- Donation submission endpoint
- Admin dashboard for managing content, users, roles, services, and settings
- MySQL-backed data storage

## Tech Stack

- Next.js 16 (App Router)
- React 19 + TypeScript
- Tailwind CSS 4
- MySQL (`mysql2`)
- JWT auth with `jose`
- UI components based on Radix UI

## Project Structure

- `app/(public)`: public website pages
- `app/admin`: protected admin pages
- `app/api`: API routes (auth, admin, contact, donations, interest)
- `components`: shared UI and layout components
- `lib`: database, auth, RBAC, and utility logic
- `database/database.sql`: database schema

## Prerequisites

- Node.js 20+
- npm or pnpm
- MySQL database

## Environment Variables

Create a `.env` file in the project root:

```env
DATABASE_URL=mysql://USER:PASSWORD@HOST:3306/DB_NAME
JWT_SECRET=replace-with-a-long-random-secret
NODE_ENV=development
```

Notes:

- `DATABASE_URL` is required by the DB client.
- `JWT_SECRET` is strongly recommended in all environments. Do not use default/fallback values in production.

## Installation

Install dependencies:

```bash
npm install
```

Or with pnpm:

```bash
pnpm install
```

## Database Setup

1. Create your MySQL database.
2. Run the SQL schema from `database/database.sql`.

Example:

```bash
mysql -u root -p YOUR_DB_NAME < database/database.sql
```

## Database Seeding

To populate your database with initial data, use the provided seeders in the `seeders/` directory. Each seeder can be run individually with ts-node or compiled to JS and run with Node.js.

Example (using ts-node):

```bash
npx ts-node seeders/users.seeder.ts
npx ts-node seeders/roles.seeder.ts
npx ts-node seeders/site-settings.seeder.ts
npx ts-node seeders/about.seeder.ts
npx ts-node seeders/services.seeder.ts
npx ts-node seeders/contents.seeder.ts
```

> Ensure your `.env` is configured and the database is created before running seeders.

## Run Locally

Start dev server:

```bash
npm run dev
```

Build for production:

```bash
npm run build
```

Start production server:

```bash
npm run start
```

Lint:

```bash
npm run lint
```

## Main Routes

Public:

- `/`
- `/about`
- `/services`
- `/campaigns`
- `/blog`
- `/contact`
- `/donate`

Admin:

- `/admin/login`
- `/admin`
- `/admin/content`
- `/admin/users`
- `/admin/roles`
- `/admin/services`
- `/admin/settings`
- `/admin/submissions`

## Admin Access

- Admin login is handled by `/api/auth/login`.
- Users are stored in the `users` table with bcrypt-hashed passwords.
- To access admin pages, ensure at least one user exists in the database with an admin-capable role.

## API Overview

- Auth: `/api/auth/login`, `/api/auth/logout`, `/api/auth/me`
- Admin: `/api/admin/*`
- Public submissions: `/api/contact`, `/api/interest`, `/api/donations`

## Deployment Notes

- Set secure production values for `DATABASE_URL` and `JWT_SECRET`.
- Ensure your MySQL instance is reachable from the deployed environment.
- Run `npm run build` before starting with `npm run start`.

MoGhozDEV

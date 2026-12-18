# SB Wears backend

Express API on Supabase (Postgres + Storage). Locally it runs on `PORT`; on Vercel
it is served from `/api` through `../api/index.js`.

## Setup

1. `cp .env.example .env` and fill in every value (see comments in the file).
   The server refuses to start if a required variable is missing.
2. `npm install`
3. `npm run dev` (nodemon) or `npm start`

Set the same variables in Vercel (Project → Settings → Environment Variables).

## Admin accounts

Admin passwords are stored as bcrypt hashes in `admins.password_hash`.

1. Once, run [sql/2026-12-18_admin_password_hash.sql](sql/2026-12-18_admin_password_hash.sql)
   in the Supabase SQL editor.
2. Create an admin, or reset a forgotten password:

   ```sh
   node scripts/createAdmin.js owner@example.com   # prompts for the password
   ```

Admins can then change their password from the dashboard (Change Password).

## Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start with auto-reload |
| `npm start` | Start |
| `npm run migrate:images` | Copy legacy images from `Public/image` to Supabase Storage |
| `node scripts/createAdmin.js <email>` | Create an admin or reset their password |

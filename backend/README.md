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

## Google login

Customers sign in with Google or, if they already have an account, with their
phone number. Both sessions last 50 days. To turn Google login on:

1. Once, run [sql/2026-12-19_google_login.sql](sql/2026-12-19_google_login.sql)
   in the Supabase SQL editor.
2. In the Google Cloud console, create an OAuth client of type "Web application".
   Under "Authorized JavaScript origins" add `https://sbwears.com`, plus
   `http://localhost` and `http://localhost:3000` for development.
3. Set its client ID as `GOOGLE_CLIENT_ID`. No client secret is needed.

Until `GOOGLE_CLIENT_ID` is set, the Google button is hidden and new customers
can sign up with a phone number.

## Wishlists

Run [sql/2026-12-28_wishlist.sql](sql/2026-12-28_wishlist.sql) once in the Supabase
SQL editor. Until then wishlists are kept in each customer's browser only; they
are copied to the database the next time that customer opens the shop.

## Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start with auto-reload |
| `npm start` | Start |
| `npm run migrate:images` | Copy legacy images from `Public/image` to Supabase Storage |
| `node scripts/createAdmin.js <email>` | Create an admin or reset their password |

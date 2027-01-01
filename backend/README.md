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

## Customer login

Customers log in with their mobile number and a 6-digit OTP. A new number gets an
account automatically. Sessions last 50 days.

## WhatsApp login codes (Gupshup)

Until Gupshup is set up, phone login is a demo: the OTP is shown on screen, so
anyone can log in with any customer's number. Do not open the shop like this.

1. In Gupshup, create a WhatsApp app and connect the business number.
2. Create a template of category "Authentication" with a "Copy code" button and
   wait for it to be approved.
3. Set `GUPSHUP_API_KEY`, `GUPSHUP_APP_NAME`, `GUPSHUP_SOURCE_NUMBER` and
   `GUPSHUP_OTP_TEMPLATE_ID`, then restart (or redeploy on Vercel).

Setting only some of them turns the demo off without sending anything; the
missing names are written to the server log.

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

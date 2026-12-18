-- Run once in the Supabase SQL editor before deploying the bcrypt admin login.
-- Stores bcrypt hashes only; plain-text passwords are never saved.
alter table public.admins add column if not exists password_hash text;

-- Admin logins look up by lower-case email.
create unique index if not exists admins_email_lower_key on public.admins (lower(email));

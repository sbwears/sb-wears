-- Google login. Run once in the Supabase SQL editor.
-- Safe to re-run; existing customers are not changed.

-- Google's permanent id for the customer's account.
alter table public.users add column if not exists google_id text;
create unique index if not exists users_google_id_key on public.users (google_id);

-- Customers who sign up with Google have no phone number.
alter table public.users alter column phone_number drop not null;

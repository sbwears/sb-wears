-- Customer wishlists. Run once in the Supabase SQL editor. Safe to re-run.
create table if not exists public.wishlist_items (
  user_id uuid not null references public.users (id) on delete cascade,
  product_id uuid not null references public.category_products (id) on delete cascade,
  added_at timestamptz not null default now(),
  primary key (user_id, product_id)
);

create index if not exists wishlist_items_product_id_idx on public.wishlist_items (product_id);

-- No policies: only the API, which uses the service-role key, can read or write it.
alter table public.wishlist_items enable row level security;

-- Make the new table visible to the API straight away.
notify pgrst, 'reload schema';

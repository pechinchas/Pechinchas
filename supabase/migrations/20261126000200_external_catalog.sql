alter table public.marketplace_products
  add column if not exists external_source text,
  add column if not exists external_item_id text,
  add column if not exists external_image_url text,
  add column if not exists source_updated_at timestamptz;

create unique index if not exists
  marketplace_products_external_reference_idx
on public.marketplace_products (
  external_source,
  external_item_id
);

grant insert (
  external_source,
  external_item_id,
  external_image_url,
  source_updated_at
)
on public.marketplace_products
to authenticated;
-- O aplicativo utiliza URLs públicas para exibir imagens e vídeos do marketplace.
-- O bucket é compartilhado por logos, mídias de produtos, campanhas e publicações do feed.
insert into storage.buckets (id, name, public)
values ('pechinchas-media', 'pechinchas-media', true)
on conflict (id) do update
set public = true;

-- Os arquivos seguem o padrão: user_id/shop_id/pasta-ou-product_id/arquivo.
-- A conta só pode enviar arquivos para uma loja da qual é proprietária.
drop policy if exists "Pechinchas owners upload shop media"
on storage.objects;

create policy "Pechinchas owners upload shop media"
on storage.objects
for insert
to authenticated
with check (
  bucket_id = 'pechinchas-media'
  and (storage.foldername(name))[1] = (select auth.uid())::text
  and exists (
    select 1
    from public.marketplace_shops s
    where s.id::text = (storage.foldername(name))[2]
      and s.owner_id = (select auth.uid())
  )
);

drop policy if exists "Pechinchas owners delete shop media"
on storage.objects;

create policy "Pechinchas owners delete shop media"
on storage.objects
for delete
to authenticated
using (
  bucket_id = 'pechinchas-media'
  and (storage.foldername(name))[1] = (select auth.uid())::text
  and exists (
    select 1
    from public.marketplace_shops s
    where s.id::text = (storage.foldername(name))[2]
      and s.owner_id = (select auth.uid())
  )
);

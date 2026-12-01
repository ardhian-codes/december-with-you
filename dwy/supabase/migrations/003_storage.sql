-- December, With You. — 003 storage buckets
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values
 ('memories','memories',true, 8388608, array['image/jpeg','image/png','image/webp']),
 ('music','music',true, 31457280, array['audio/mpeg','audio/mp4','audio/ogg','audio/wav','image/jpeg','image/png','image/webp'])
on conflict (id) do nothing;

create policy "ian uploads" on storage.objects for insert to authenticated
  with check (bucket_id in ('memories','music') and public.app_role() = 'ian');
create policy "ian updates" on storage.objects for update to authenticated
  using (bucket_id in ('memories','music') and public.app_role() = 'ian');
create policy "ian deletes" on storage.objects for delete to authenticated
  using (bucket_id in ('memories','music') and public.app_role() = 'ian');
-- Public buckets serve files by URL (UUID file names). Listing is NOT allowed for anon.

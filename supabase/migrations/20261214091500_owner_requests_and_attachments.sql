-- Centralize request handling while keeping customer data private.

alter table public.requests
  add column if not exists attachment_path text;

alter table public.requests
  drop constraint if exists requests_attachment_path_check;

alter table public.requests
  add constraint requests_attachment_path_check check (
    attachment_path is null
    or attachment_path ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/[^/]{1,180}\.(pdf|jpg|jpeg|png)$'
  );

drop policy if exists requests_admin_read on public.requests;
drop policy if exists requests_admin_update_status on public.requests;
drop policy if exists requests_owner_read on public.requests;
drop policy if exists requests_owner_update on public.requests;

create policy requests_owner_read
  on public.requests
  for select
  to authenticated
  using ((select auth.uid()) = '35978b9b-b3aa-4179-b15e-404a8ecea8cd'::uuid);

create policy requests_owner_update
  on public.requests
  for update
  to authenticated
  using ((select auth.uid()) = '35978b9b-b3aa-4179-b15e-404a8ecea8cd'::uuid)
  with check (
    (select auth.uid()) = '35978b9b-b3aa-4179-b15e-404a8ecea8cd'::uuid
    and status in ('new', 'in_review', 'accepted', 'rejected')
  );

grant insert on public.requests to anon, authenticated;
grant select, update on public.requests to authenticated;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'request-attachments',
  'request-attachments',
  false,
  10485760,
  array['application/pdf', 'image/jpeg', 'image/png']
)
on conflict (id) do update
set public = false,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists request_attachments_public_upload on storage.objects;
drop policy if exists request_attachments_owner_read on storage.objects;
drop policy if exists request_attachments_owner_delete on storage.objects;

create policy request_attachments_public_upload
  on storage.objects
  for insert
  to anon, authenticated
  with check (
    bucket_id = 'request-attachments'
    and (storage.foldername(name))[1] ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
    and lower(storage.filename(name)) ~ '\.(pdf|jpg|jpeg|png)$'
  );

create policy request_attachments_owner_read
  on storage.objects
  for select
  to authenticated
  using (bucket_id = 'request-attachments' and (select auth.uid()) = '35978b9b-b3aa-4179-b15e-404a8ecea8cd'::uuid);

create policy request_attachments_owner_delete
  on storage.objects                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      
  for delete
  to authenticated
  using (bucket_id = 'request-attachments' and (select auth.uid()) = '35978b9b-b3aa-4179-b15e-404a8ecea8cd'::uuid);

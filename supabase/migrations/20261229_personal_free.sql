-- Additive, transactional migration for PageLayout personal free pilot.
-- Existing projects/cards/subscriptions/Stripe functions are not migrated.
begin;
create table public.solo_free_accounts(
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);
alter table public.solo_free_accounts enable row level security;
revoke all on public.solo_free_accounts from anon, authenticated;
create table public.solo_free_projects(
  user_id uuid not null references public.solo_free_accounts(user_id) on delete cascade,
  slot smallint not null check(slot in (1,2)),
  project_id text not null check(length(project_id) between 1 and 120),
  total_pages integer not null check(total_pages between 2 and 32),
  primary key(user_id,slot), unique(user_id,project_id)
);
alter table public.solo_free_projects enable row level security;
revoke all on public.solo_free_projects from anon, authenticated;
grant select on public.solo_free_projects to authenticated;
create policy solo_list_own on public.solo_free_projects for select to authenticated using (user_id=auth.uid());

-- Slots are claimed in a serialized transaction and remain tied to the ID.
create function public.solo_claim_project(p_project_id text,p_total_pages int)
returns integer language plpgsql security definer set search_path='' as $$
declare u uuid:=auth.uid(); s integer;
begin
  if u is null or p_project_id is null or length(p_project_id) not between 1 and 120 or p_total_pages is null or p_total_pages not between 2 and 32 then
    raise exception 'Invalid personal project';
  end if;
  perform pg_catalog.pg_advisory_xact_lock(78201301);
  if not exists(select 1 from public.solo_free_accounts where user_id=u) then
    if (select count(*) from public.solo_free_accounts)>=30 then
      raise exception 'Free pilot currently full';
    end if;
    insert into public.solo_free_accounts(user_id) values(u);
  end if;
  select slot into s from public.solo_free_projects where user_id=u and project_id=p_project_id;
  if s is not null then
    update public.solo_free_projects set total_pages=p_total_pages where user_id=u and slot=s;
    return s;
  end if;
  select g into s from pg_catalog.generate_series(1,2) g
  where not exists(select 1 from public.solo_free_projects p where p.user_id=u and p.slot=g)
  order by g limit 1;
  if s is null then raise exception 'Personal project limit (2) reached'; end if;
  -- Never overwrite an object left behind by an incomplete deletion.
  if exists(select 1 from storage.objects where bucket_id='pagelayout-solo-v1' and name=u::text||'/'||s::text||'.json') then
    raise exception 'Personal storage slot requires cleanup';
  end if;
  insert into public.solo_free_projects(user_id,slot,project_id,total_pages)
  values(u,s,p_project_id,p_total_pages);
  return s;
end;
$$;
revoke all on function public.solo_claim_project(text,int) from public,anon;
grant execute on function public.solo_claim_project(text,int) to authenticated;

create function public.solo_release_project(p_project_id text)
returns boolean language plpgsql security definer set search_path='' as $$
declare u uuid:=auth.uid(); s integer;
begin
  if u is null then raise exception 'Login required'; end if;
  perform pg_catalog.pg_advisory_xact_lock(78201301);
  select slot into s from public.solo_free_projects where user_id=u and project_id=p_project_id;
  if s is null then return true; end if;
  if exists(select 1 from storage.objects where bucket_id='pagelayout-solo-v1' and name=u::text||'/'||s::text||'.json') then
    raise exception 'Delete the personal file before releasing its slot';
  end if;
  delete from public.solo_free_projects where user_id=u and slot=s;
  return true;
end;
$$;
revoke all on function public.solo_release_project(text) from public,anon;
grant execute on function public.solo_release_project(text) to authenticated;

insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values('pagelayout-solo-v1','pagelayout-solo-v1',false,10000000,array['application/json']);
-- Exactly two authenticated private JSON objects per admitted account; hard
-- 10,000,000-byte object limit from the Storage service, 20 MB/account.
create policy solo_object_select on storage.objects for select to authenticated
using(bucket_id='pagelayout-solo-v1' and exists(
 select 1 from public.solo_free_projects p where p.user_id=auth.uid() and name=p.user_id::text||'/'||p.slot::text||'.json'));
create policy solo_object_insert on storage.objects for insert to authenticated
with check(bucket_id='pagelayout-solo-v1' and exists(
 select 1 from public.solo_free_projects p where p.user_id=auth.uid() and name=p.user_id::text||'/'||p.slot::text||'.json'));
create policy solo_object_update on storage.objects for update to authenticated
using(bucket_id='pagelayout-solo-v1' and exists(
 select 1 from public.solo_free_projects p where p.user_id=auth.uid() and name=p.user_id::text||'/'||p.slot::text||'.json'))
with check(bucket_id='pagelayout-solo-v1' and exists(
 select 1 from public.solo_free_projects p where p.user_id=auth.uid() and name=p.user_id::text||'/'||p.slot::text||'.json'));
create policy solo_object_delete on storage.objects for delete to authenticated
using(bucket_id='pagelayout-solo-v1' and exists(
 select 1 from public.solo_free_projects p where p.user_id=auth.uid() and name=p.user_id::text||'/'||p.slot::text||'.json'));
commit;

-- PageLayout: projects/cards アクセス制御修正
-- Supabase ダッシュボード → SQL Editor に貼り付けて実行してください。
-- （既存のポリシー名が異なる場合は「Authentication > Policies」で
--   projects / cards テーブルの現在のポリシー名を確認し、
--   下の drop policy 部分を実際の名前に合わせて調整してください）

alter table public.projects enable row level security;
alter table public.cards enable row level security;

-- 既存の緩いポリシー（全許可など）が残っていると効果がないため、
-- projects / cards に付与済みの全ポリシーを一旦削除してから作り直します。
do $$
declare pol record;
begin
  for pol in select policyname from pg_policies where schemaname='public' and tablename='projects' loop
    execute format('drop policy %I on public.projects', pol.policyname);
  end loop;
  for pol in select policyname from pg_policies where schemaname='public' and tablename='cards' loop
    execute format('drop policy %I on public.cards', pol.policyname);
  end loop;
end $$;

-- ===== projects =====
-- 閲覧・更新: 所有者(user_id) 本人 または collaborators配列にメールが載っている招待メンバーのみ
create policy "projects_select_owner_or_collaborator"
on public.projects for select
using (
  user_id = auth.uid()
  or exists (
    select 1 from jsonb_array_elements(coalesce(collaborators, '[]'::jsonb)) as c
    where lower(c->>'email') = lower(auth.jwt()->>'email')
  )
);

create policy "projects_update_owner_or_collaborator"
on public.projects for update
using (
  user_id = auth.uid()
  or exists (
    select 1 from jsonb_array_elements(coalesce(collaborators, '[]'::jsonb)) as c
    where lower(c->>'email') = lower(auth.jwt()->>'email')
  )
);

-- 新規作成: 自分自身を所有者(user_id)とする行しか作れない
-- （招待されただけのユーザーが勝手にプロジェクトを量産できないようにする）
create policy "projects_insert_owner_only"
on public.projects for insert
with check (user_id = auth.uid());

-- 削除: 所有者のみ
create policy "projects_delete_owner_only"
on public.projects for delete
using (user_id = auth.uid());

-- ===== cards =====
-- 閲覧: 親プロジェクトにアクセス権がある場合のみ
create policy "cards_select_via_project"
on public.cards for select
using (
  exists (
    select 1 from public.projects p
    where p.id = cards.project_id
      and (
        p.user_id = auth.uid()
        or exists (
          select 1 from jsonb_array_elements(coalesce(p.collaborators, '[]'::jsonb)) as c
          where lower(c->>'email') = lower(auth.jwt()->>'email')
        )
      )
  )
);

-- 追加・更新・削除: 同じく親プロジェクトへのアクセス権がある場合のみ
create policy "cards_write_via_project"
on public.cards for all
using (
  exists (
    select 1 from public.projects p
    where p.id = cards.project_id
      and (
        p.user_id = auth.uid()
        or exists (
          select 1 from jsonb_array_elements(coalesce(p.collaborators, '[]'::jsonb)) as c
          where lower(c->>'email') = lower(auth.jwt()->>'email')
        )
      )
  )
)
with check (
  exists (
    select 1 from public.projects p
    where p.id = cards.project_id
      and (
        p.user_id = auth.uid()
        or exists (
          select 1 from jsonb_array_elements(coalesce(p.collaborators, '[]'::jsonb)) as c
          where lower(c->>'email') = lower(auth.jwt()->>'email')
        )
      )
  )
);

-- אקסלית (EXCELIT) - סכמת מסד הנתונים ב-Supabase
-- להריץ פעם אחת ב-SQL Editor של הפרויקט.

-- טבלה אחת שמחזיקה את כל האוספים (requests, old, third, attendance, config ...)
create table if not exists public.docs (
  collection text        not null,
  id         text        not null,
  data       jsonb       not null default '{}'::jsonb,
  updated_at timestamptz not null default now(),
  primary key (collection, id)
);

create index if not exists docs_collection_idx on public.docs (collection);

-- הרשאות: רק משתמשים מחוברים. כתיבה לאוספים config/pages/months (ייבוא, שמות, עמודים) - רק למנהל
-- (app_metadata.role = 'admin').
alter table public.docs enable row level security;
revoke all on public.docs from anon;

drop policy if exists "docs_select" on public.docs;
drop policy if exists "docs_insert" on public.docs;
drop policy if exists "docs_update" on public.docs;
drop policy if exists "docs_delete" on public.docs;

create or replace function public.is_admin() returns boolean language sql stable as $$
  select coalesce((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin', false)
$$;

create policy "docs_select" on public.docs for select to authenticated using (true);
create policy "docs_insert" on public.docs for insert to authenticated
  with check (collection not in ('config','pages','months') or public.is_admin());
create policy "docs_update" on public.docs for update to authenticated
  using (collection not in ('config','pages','months') or public.is_admin())
  with check (collection not in ('config','pages','months') or public.is_admin());
create policy "docs_delete" on public.docs for delete to authenticated
  using (collection not in ('config','pages','months') or public.is_admin());

-- עדכון חלקי (merge) של מסמך קיים, כמו update ב-Firestore.
-- מחזיר true אם המסמך קיים ועודכן, אחרת false.
create or replace function public.doc_merge(p_collection text, p_id text, p_patch jsonb)
returns boolean
language plpgsql
security invoker
as $$
declare n int;
begin
  update public.docs
     set data = data || p_patch, updated_at = now()
   where collection = p_collection and id = p_id;
  get diagnostics n = row_count;
  return n > 0;
end;
$$;

-- סנכרון בזמן אמת (Realtime)
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
     where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'docs'
  ) then
    alter publication supabase_realtime add table public.docs;
  end if;
end $$;

-- ===== מתג השבתה לבעלת המערכת (tlnshrv@gmail.com) =====
-- config/system {disabled:bool}. כשהוא true רק is_owner() ניגשת ל-docs. המסמך עצמו: כתיבה רק לבעלת המערכת, ללא מחיקה מה-API.
-- (המדיניות המלאה הוחלה כמיגרציה system_kill_switch בפרויקט.) להשבתה/החזרה ישירות ב-SQL Editor:
--   update public.docs set data='{"disabled":true}' where collection='config' and id='system';
--   update public.docs set data='{"disabled":false}' where collection='config' and id='system';

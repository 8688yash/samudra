-- Samudra maritime learning schema foundation. Review and apply to a non-production project first.
create extension if not exists pgcrypto;

create table if not exists public.samudra_roles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  role text not null check (role in ('content_admin','content_reviewer')),
  created_at timestamptz not null default now()
);

create or replace function public.samudra_can_manage_content()
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.samudra_roles r
    where r.user_id = (select auth.uid())
      and r.role in ('content_admin','content_reviewer')
  );
$$;
revoke all on function public.samudra_can_manage_content() from public;
grant execute on function public.samudra_can_manage_content() to authenticated;

create table if not exists public.maritime_sources (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  publisher text not null,
  canonical_url text not null,
  edition_label text,
  access_status text not null default 'unknown' check (access_status in ('public_text','sales_publication','catalogue','licensed','unknown')),
  reuse_status text not null default 'review_required' check (reuse_status in ('public_domain','licensed','limited_quote','link_only','review_required')),
  verified_at date,
  superseded_by uuid references public.maritime_sources(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.maritime_categories (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  description text not null default '',
  parent_id uuid references public.maritime_categories(id) on delete set null,
  sort_order integer not null default 0,
  status text not null default 'draft' check (status in ('draft','review','approved','published','archived')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.maritime_articles (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  category_id uuid references public.maritime_categories(id) on delete set null,
  title text not null,
  summary text not null default '',
  difficulty text not null default 'introductory' check (difficulty in ('introductory','intermediate','advanced')),
  reading_minutes integer check (reading_minutes is null or reading_minutes > 0),
  content_markdown text not null default '',
  status text not null default 'draft' check (status in ('draft','processing','review','verified','approved','published','superseded','archived')),
  version integer not null default 1 check (version > 0),
  source_id uuid references public.maritime_sources(id) on delete set null,
  source_edition text,
  rights_note text not null default '',
  verified_at date,
  reviewed_by uuid references auth.users(id) on delete set null,
  superseded_by uuid references public.maritime_articles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists maritime_articles_category_status_idx on public.maritime_articles(category_id, status);

create table if not exists public.maritime_article_sections (
  id uuid primary key default gen_random_uuid(),
  article_id uuid not null references public.maritime_articles(id) on delete cascade,
  parent_id uuid references public.maritime_article_sections(id) on delete cascade,
  stable_key text not null,
  title text not null,
  section_kind text not null default 'explanation' check (section_kind in ('chapter','part','section','rule','annex','explanation','example','warning','reference')),
  body_markdown text not null default '',
  sort_order integer not null default 0,
  source_id uuid references public.maritime_sources(id) on delete set null,
  source_locator text,
  rights_status text not null default 'original' check (rights_status in ('original','public_domain','licensed','limited_quote','link_only','review_required')),
  status text not null default 'draft' check (status in ('draft','review','approved','published','archived')),
  unique(article_id, stable_key)
);
create index if not exists maritime_sections_article_order_idx on public.maritime_article_sections(article_id, sort_order);

create table if not exists public.maritime_questions (
  id uuid primary key default gen_random_uuid(),
  stable_key text not null unique,
  exam_slug text not null,
  subject_slug text not null,
  topic_slug text not null,
  question_type text not null check (question_type in ('mcq','descriptive','numerical')),
  prompt text not null,
  source_id uuid references public.maritime_sources(id) on delete set null,
  provenance text not null default 'original',
  reuse_status text not null default 'original' check (reuse_status in ('original','licensed','public_domain','review_required')),
  status text not null default 'draft' check (status in ('draft','review','verified','published','archived')),
  version integer not null default 1,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists maritime_questions_filter_idx on public.maritime_questions(exam_slug, subject_slug, topic_slug, status);

create table if not exists public.maritime_question_options (
  id uuid primary key default gen_random_uuid(),
  question_id uuid not null references public.maritime_questions(id) on delete cascade,
  option_key text not null,
  body text not null,
  sort_order integer not null default 0,
  unique(question_id, option_key)
);

-- Keep answer keys and marking guidance out of the public question response.
create table if not exists public.maritime_question_answer_keys (
  question_id uuid primary key references public.maritime_questions(id) on delete cascade,
  correct_option_id uuid references public.maritime_question_options(id) on delete set null,
  explanation text not null default '',
  rubric jsonb not null default '[]'::jsonb,
  numerical_answer jsonb,
  updated_at timestamptz not null default now()
);

create table if not exists public.maritime_question_attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  question_id uuid not null references public.maritime_questions(id) on delete cascade,
  selected_option_id uuid references public.maritime_question_options(id) on delete set null,
  response_text text,
  is_correct boolean,
  elapsed_seconds integer check (elapsed_seconds is null or elapsed_seconds >= 0),
  attempted_at timestamptz not null default now()
);
create index if not exists maritime_attempts_user_date_idx on public.maritime_question_attempts(user_id, attempted_at desc);

create table if not exists public.maritime_bookmarks (
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  resource_kind text not null check (resource_kind in ('article','section','question','publication')),
  resource_key text not null,
  created_at timestamptz not null default now(),
  primary key(user_id, resource_kind, resource_key)
);

alter table public.samudra_roles enable row level security;
alter table public.maritime_sources enable row level security;
alter table public.maritime_categories enable row level security;
alter table public.maritime_articles enable row level security;
alter table public.maritime_article_sections enable row level security;
alter table public.maritime_questions enable row level security;
alter table public.maritime_question_options enable row level security;
alter table public.maritime_question_answer_keys enable row level security;
alter table public.maritime_question_attempts enable row level security;
alter table public.maritime_bookmarks enable row level security;

-- Role assignments must be provisioned by a trusted service-role administrator.
create policy "users read own role" on public.samudra_roles for select to authenticated using (user_id = (select auth.uid()));
create policy "published sources visible" on public.maritime_sources for select to anon, authenticated using (true);
create policy "content editors manage sources" on public.maritime_sources for all to authenticated using (public.samudra_can_manage_content()) with check (public.samudra_can_manage_content());
create policy "published categories visible" on public.maritime_categories for select to anon, authenticated using (status = 'published' or public.samudra_can_manage_content());
create policy "content editors manage categories" on public.maritime_categories for all to authenticated using (public.samudra_can_manage_content()) with check (public.samudra_can_manage_content());
create policy "published articles visible" on public.maritime_articles for select to anon, authenticated using (status = 'published' or public.samudra_can_manage_content());
create policy "content editors manage articles" on public.maritime_articles for all to authenticated using (public.samudra_can_manage_content()) with check (public.samudra_can_manage_content());
create policy "published sections visible" on public.maritime_article_sections for select to anon, authenticated using (status = 'published' or public.samudra_can_manage_content());
create policy "content editors manage sections" on public.maritime_article_sections for all to authenticated using (public.samudra_can_manage_content()) with check (public.samudra_can_manage_content());
create policy "published questions visible" on public.maritime_questions for select to anon, authenticated using (status = 'published' or public.samudra_can_manage_content());
create policy "content editors manage questions" on public.maritime_questions for all to authenticated using (public.samudra_can_manage_content()) with check (public.samudra_can_manage_content());
create policy "published options visible" on public.maritime_question_options for select to anon, authenticated using (
  exists (select 1 from public.maritime_questions q where q.id = question_id and (q.status = 'published' or public.samudra_can_manage_content()))
);
create policy "content editors manage options" on public.maritime_question_options for all to authenticated using (public.samudra_can_manage_content()) with check (public.samudra_can_manage_content());
create policy "content editors manage answer keys" on public.maritime_question_answer_keys for all to authenticated using (public.samudra_can_manage_content()) with check (public.samudra_can_manage_content());
create policy "users manage own attempts" on public.maritime_question_attempts for all to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "users manage own bookmarks" on public.maritime_bookmarks for all to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

grant select on public.maritime_sources, public.maritime_categories, public.maritime_articles, public.maritime_article_sections, public.maritime_questions, public.maritime_question_options to anon, authenticated;
grant select on public.maritime_question_attempts, public.maritime_bookmarks, public.samudra_roles to authenticated;
grant insert, update, delete on public.maritime_question_attempts, public.maritime_bookmarks to authenticated;
grant select, insert, update, delete on public.maritime_sources, public.maritime_categories, public.maritime_articles, public.maritime_article_sections, public.maritime_questions, public.maritime_question_options, public.maritime_question_answer_keys to authenticated;

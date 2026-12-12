create table if not exists projects (
  slug text primary key check (slug ~ '^[a-z0-9-]+$' and char_length(slug) <= 64),
  name text not null check (char_length(name) between 1 and 100),
  tagline text not null default '' check (char_length(tagline) <= 160),
  status text not null check (status in ('building','live','paused')),
  repo_url text check (repo_url is null or repo_url like 'https://github.com/%'),
  live_url text check (live_url is null or live_url like 'https://%'),
  sort_order integer not null default 0,
  updated_at timestamptz not null default now()
);

create index if not exists projects_status_sort_idx on projects (status, sort_order, name);

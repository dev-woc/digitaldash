create table if not exists posts (
  id uuid primary key default gen_random_uuid(),
  type text not null check (type in ('embed','link','writeup')),
  title text not null,
  url text,
  embed_provider text check (embed_provider in ('youtube','tiktok')),
  body text,
  tags text[] not null default '{}',
  published_at timestamptz not null default now(),
  source text not null default 'jordan',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists posts_published_at_idx on posts (published_at desc);
create index if not exists posts_tags_gin_idx on posts using gin (tags);

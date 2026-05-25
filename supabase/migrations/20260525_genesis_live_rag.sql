create extension if not exists vector with schema extensions;

create table if not exists public.genesis_rag_chunks (
  id bigserial primary key,
  source_name text not null,
  chunk_key text not null unique,
  chunk_text text not null,
  asset_id text,
  asset_type text,
  site text,
  corrosion_mechanism text,
  risk_score numeric,
  predicted_failure_months numeric,
  metadata jsonb not null default '{}'::jsonb,
  embedding extensions.vector(384) not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists genesis_rag_chunks_asset_id_idx
  on public.genesis_rag_chunks (asset_id);

create index if not exists genesis_rag_chunks_mechanism_idx
  on public.genesis_rag_chunks (corrosion_mechanism);

create index if not exists genesis_rag_chunks_risk_score_idx
  on public.genesis_rag_chunks (risk_score desc);

create or replace function public.set_genesis_rag_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists set_genesis_rag_updated_at on public.genesis_rag_chunks;
create trigger set_genesis_rag_updated_at
before update on public.genesis_rag_chunks
for each row execute function public.set_genesis_rag_updated_at();

alter table public.genesis_rag_chunks enable row level security;

revoke all on public.genesis_rag_chunks from anon, authenticated;

create or replace function public.match_genesis_rag_chunks(
  query_embedding extensions.vector(384),
  match_threshold float default 0.08,
  match_count int default 6
)
returns table (
  id bigint,
  source_name text,
  chunk_key text,
  chunk_text text,
  asset_id text,
  asset_type text,
  site text,
  corrosion_mechanism text,
  risk_score numeric,
  predicted_failure_months numeric,
  metadata jsonb,
  similarity float
)
language sql
stable
security definer
set search_path = public, extensions
as $$
  select
    c.id,
    c.source_name,
    c.chunk_key,
    c.chunk_text,
    c.asset_id,
    c.asset_type,
    c.site,
    c.corrosion_mechanism,
    c.risk_score,
    c.predicted_failure_months,
    c.metadata,
    1 - (c.embedding <=> query_embedding) as similarity
  from public.genesis_rag_chunks c
  where 1 - (c.embedding <=> query_embedding) > match_threshold
  order by c.embedding <=> query_embedding
  limit least(match_count, 20);
$$;

revoke all on function public.match_genesis_rag_chunks(extensions.vector(384), float, int) from public, anon, authenticated;
grant execute on function public.match_genesis_rag_chunks(extensions.vector(384), float, int) to service_role;

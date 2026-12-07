-- Biblioteca do Altar: tabela de livros + bucket de PDFs
-- Usa o mesmo projeto Supabase do Altares. Nomes prefixados com
-- "biblioteca_" para não colidir com as tabelas do Altares (artists,
-- albums, tracks, etc).

create table if not exists public.biblioteca_livros (
  slug text primary key,
  titulo text not null,
  subtitulo text not null default '',
  categoria text not null default '',
  descricao_curta text not null default '',
  icone text not null default '📘',
  disponivel boolean not null default true,
  external_url text,
  ordem integer not null default 0,
  created_at timestamptz not null default now()
);

alter table public.biblioteca_livros enable row level security;

create policy "Livros are viewable by everyone"
  on public.biblioteca_livros for select
  using (true);

create policy "Only admin can insert livros"
  on public.biblioteca_livros for insert
  with check ((auth.jwt() ->> 'email') = 'almaishernandes@gmail.com');

create policy "Only admin can update livros"
  on public.biblioteca_livros for update
  using ((auth.jwt() ->> 'email') = 'almaishernandes@gmail.com');

create policy "Only admin can delete livros"
  on public.biblioteca_livros for delete
  using ((auth.jwt() ->> 'email') = 'almaishernandes@gmail.com');

-- Bucket público para os PDFs dos livros
insert into storage.buckets (id, name, public)
values ('biblioteca-arquivos', 'biblioteca-arquivos', true)
on conflict (id) do nothing;

create policy "Biblioteca files are viewable by everyone"
  on storage.objects for select
  using (bucket_id = 'biblioteca-arquivos');

create policy "Only admin can upload biblioteca files"
  on storage.objects for insert
  with check (bucket_id = 'biblioteca-arquivos' and (auth.jwt() ->> 'email') = 'almaishernandes@gmail.com');

create policy "Only admin can update biblioteca files"
  on storage.objects for update
  using (bucket_id = 'biblioteca-arquivos' and (auth.jwt() ->> 'email') = 'almaishernandes@gmail.com');

create policy "Only admin can delete biblioteca files"
  on storage.objects for delete
  using (bucket_id = 'biblioteca-arquivos' and (auth.jwt() ->> 'email') = 'almaishernandes@gmail.com');

-- Dado inicial: o e-book ja cadastrado manualmente
insert into public.biblioteca_livros
  (slug, titulo, subtitulo, categoria, descricao_curta, icone, disponivel, external_url, ordem)
values
  (
    'servir-no-altar-ebook-acolitos-e-coroinhas-celular',
    'E-Book Servir no Altar',
    '',
    '',
    '',
    '📗',
    true,
    '/livros/servir-no-altar.pdf',
    0
  )
on conflict (slug) do nothing;

notify pgrst, 'reload schema';

-- Biblioteca do Altar: sorteio (rifa) com transmissão ao vivo pelo YouTube
-- Uma linha só (id = 'atual'), editada pela área /admin.

create table if not exists public.biblioteca_sorteio (
  id text primary key default 'atual',
  titulo text not null default 'Sorteio da imagem de São Carlo Acutis',
  descricao text not null default '',
  data_hora timestamptz,
  local text not null default '',
  foto_url text,
  youtube_url text,
  numero_sorteado text,
  ganhador text,
  mostrar_na_inicial boolean not null default true,
  updated_at timestamptz not null default now()
);

alter table public.biblioteca_sorteio enable row level security;

create policy "Sorteio is viewable by everyone"
  on public.biblioteca_sorteio for select
  using (true);

create policy "Only admin can insert sorteio"
  on public.biblioteca_sorteio for insert
  with check ((auth.jwt() ->> 'email') = 'almaishernandes@gmail.com');

create policy "Only admin can update sorteio"
  on public.biblioteca_sorteio for update
  using ((auth.jwt() ->> 'email') = 'almaishernandes@gmail.com');

insert into public.biblioteca_sorteio (id, descricao)
values (
  'atual',
  'Sorteio feito na urna com os números da rifa impressa, transmitido ao vivo. A gravação fica nesta página para quem quiser assistir depois.'
)
on conflict (id) do nothing;

notify pgrst, 'reload schema';

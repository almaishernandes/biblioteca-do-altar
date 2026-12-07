-- Biblioteca do Altar: adiciona capa (imagem) aos livros
alter table public.biblioteca_livros
  add column if not exists capa_url text;

notify pgrst, 'reload schema';

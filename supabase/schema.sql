-- Esquema para quando migrares para o Supabase (SQL Editor).

create table public.profiles (
  id uuid primary key references auth.users on delete cascade,
  username text,
  role text not null default 'user' check (role in ('admin', 'user'))
);

create table public.videos (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text not null default '',
  video_url text not null,
  thumb_url text,
  placement text not null default 'home' check (placement in ('home', 'reels')),
  created_at timestamptz not null default now()
);

create table public.likes (
  video_id uuid references public.videos on delete cascade,
  user_id uuid references auth.users on delete cascade,
  primary key (video_id, user_id)
);

create table public.comments (
  id uuid primary key default gen_random_uuid(),
  video_id uuid not null references public.videos on delete cascade,
  user_id uuid not null references auth.users on delete cascade,
  text text not null check (char_length(text) between 1 and 500),
  created_at timestamptz not null default now()
);

create table public.site_settings (
  id int primary key default 1 check (id = 1),
  header_image_url text
);
insert into public.site_settings (id) values (1);

-- Segurança (RLS)
alter table public.profiles enable row level security;
alter table public.videos enable row level security;
alter table public.likes enable row level security;
alter table public.comments enable row level security;
alter table public.site_settings enable row level security;

create function public.is_admin() returns boolean
language sql security definer set search_path = public as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin');
$$;

create policy "perfil proprio" on public.profiles for select using (id = auth.uid());

create policy "ver videos" on public.videos for select using (true);
create policy "admin gere videos" on public.videos for all using (public.is_admin()) with check (public.is_admin());

create policy "ver likes" on public.likes for select using (true);
create policy "gostar" on public.likes for insert with check (user_id = auth.uid());
create policy "retirar like" on public.likes for delete using (user_id = auth.uid());

create policy "ver comentarios" on public.comments for select using (true);
create policy "comentar" on public.comments for insert with check (user_id = auth.uid());
create policy "apagar proprio comentario" on public.comments for delete using (user_id = auth.uid() or public.is_admin());

create policy "ver definicoes" on public.site_settings for select using (true);
create policy "admin altera definicoes" on public.site_settings for update using (public.is_admin());

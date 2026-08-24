-- CarSerra: catálogo público e administração protegida.
-- Execute esta migration pelo Supabase CLI ou pelo SQL Editor, como administrador do projeto.

create extension if not exists pgcrypto;

create type public.vehicle_type as enum ('carro', 'moto');
create type public.vehicle_status as enum ('ativo', 'inativo');

create table public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

create table public.vehicles (
  id uuid primary key default gen_random_uuid(),
  type public.vehicle_type not null,
  brand text not null check (char_length(trim(brand)) > 0),
  model text not null check (char_length(trim(model)) > 0),
  version text not null default '',
  year integer not null check (year between 1900 and 2100),
  mileage integer not null default 0 check (mileage >= 0),
  transmission text not null default '',
  fuel text not null default '',
  price numeric(12,2) not null check (price >= 0),
  city text not null default '',
  description text not null default '',
  whatsapp text not null default '',
  status public.vehicle_status not null default 'ativo',
  featured boolean not null default false,
  extra_data jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.vehicle_images (
  id uuid primary key default gen_random_uuid(),
  vehicle_id uuid not null references public.vehicles(id) on delete cascade,
  storage_path text not null unique,
  alt_text text not null default '',
  position integer not null default 0 check (position >= 0),
  is_primary boolean not null default false,
  created_at timestamptz not null default now()
);

create unique index vehicle_images_one_primary_per_vehicle
  on public.vehicle_images (vehicle_id) where is_primary;
create index vehicles_public_catalog_idx on public.vehicles (status, featured desc, created_at desc);
create index vehicles_type_idx on public.vehicles (type, status);
create index vehicle_images_order_idx on public.vehicle_images (vehicle_id, position, created_at);

-- Chaves como hero_image podem ser incluídas sem alterar a tabela no futuro.
create table public.site_images (
  key text primary key check (key ~ '^[a-z0-9_-]+$'),
  storage_path text not null default '',
  alt_text text not null default '',
  updated_at timestamptz not null default now(),
  updated_by uuid references auth.users(id) on delete set null
);

create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end;
$$;

create trigger vehicles_set_updated_at before update on public.vehicles
for each row execute function public.set_updated_at();
create trigger site_images_set_updated_at before update on public.site_images
for each row execute function public.set_updated_at();

-- SECURITY DEFINER evita que a checagem de papel dependa de políticas recursivas.
create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.admin_users where user_id = auth.uid());
$$;

alter table public.admin_users enable row level security;
alter table public.vehicles enable row level security;
alter table public.vehicle_images enable row level security;
alter table public.site_images enable row level security;

-- Usuários não podem conceder a si próprios acesso administrativo.
create policy "admins read own role" on public.admin_users for select
  using (user_id = auth.uid());

create policy "public reads active vehicles" on public.vehicles for select
  using (status = 'ativo' or public.is_admin());
create policy "admins manage vehicles" on public.vehicles for all
  using (public.is_admin()) with check (public.is_admin());

create policy "public reads images of active vehicles" on public.vehicle_images for select
  using (public.is_admin() or exists (
    select 1 from public.vehicles v where v.id = vehicle_id and v.status = 'ativo'
  ));
create policy "admins manage vehicle images" on public.vehicle_images for all
  using (public.is_admin()) with check (public.is_admin());

create policy "public reads site images" on public.site_images for select using (true);
create policy "admins manage site images" on public.site_images for all
  using (public.is_admin()) with check (public.is_admin());

-- Os buckets são públicos para que imagens de anúncios ativos possam ser exibidas no site.
-- Somente administradores autenticados podem listar, enviar, atualizar ou excluir objetos.
insert into storage.buckets (id, name, public)
values ('vehicle-images', 'vehicle-images', true), ('site-images', 'site-images', true)
on conflict (id) do update set public = excluded.public;

create policy "public reads vehicle image objects" on storage.objects for select
  using (bucket_id = 'vehicle-images');
create policy "public reads site image objects" on storage.objects for select
  using (bucket_id = 'site-images');
create policy "admins manage vehicle image objects" on storage.objects for all
  using (bucket_id = 'vehicle-images' and public.is_admin())
  with check (bucket_id = 'vehicle-images' and public.is_admin());
create policy "admins manage site image objects" on storage.objects for all
  using (bucket_id = 'site-images' and public.is_admin())
  with check (bucket_id = 'site-images' and public.is_admin());

-- Após criar um usuário em Authentication > Users, promova-o manualmente:
-- insert into public.admin_users (user_id) values ('UUID_DO_USUARIO');

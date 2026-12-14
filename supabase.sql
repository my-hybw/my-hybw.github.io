-- Rode isto no Supabase: SQL Editor > New query > Run
create table if not exists profiles (
  id uuid primary key references auth.users on delete cascade,
  name text not null default 'Atleta',
  avatar jsonb not null default '{}'::jsonb,
  xp int not null default 0,
  brand int not null default 0,
  protein_days int not null default 0,
  created_at timestamptz not null default now()
);
create table if not exists workouts (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users on delete cascade,
  kind text not null,
  duration_min int not null default 0,
  distance_km numeric,
  rpe int not null check (rpe between 1 and 10),
  note text,
  xp int not null default 0,
  created_at timestamptz not null default now()
);
create table if not exists exams (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users on delete cascade,
  kind text not null,          -- 'bio' ou 'blood'
  name text not null,          -- ex.: 'Peso', 'Vitamina D'
  value numeric not null,
  unit text,
  taken_on date not null default current_date
);

alter table profiles enable row level security;
alter table workouts enable row level security;
alter table exams enable row level security;

-- Ranking: quem está logado vê nome, avatar e XP do time. Cada um só altera o próprio perfil.
create policy "time ve perfis" on profiles for select to authenticated using (true);
create policy "cria o proprio perfil" on profiles for insert to authenticated with check (auth.uid() = id);
create policy "edita o proprio perfil" on profiles for update to authenticated using (auth.uid() = id);

-- Treinos e exames são privados: só a própria pessoa vê.
create policy "treinos proprios" on workouts for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "exames proprios" on exams for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);

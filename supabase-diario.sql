-- Rode no Supabase: SQL Editor > New query > Run
-- Ativa a página "Meu diário": título nos treinos e fotos.
alter table workouts add column if not exists title text;

create table if not exists workout_photos (
  id bigint generated always as identity primary key,
  workout_id bigint not null references workouts on delete cascade,
  user_id uuid not null references auth.users on delete cascade,
  thumb text not null,
  full_img text not null,
  created_at timestamptz not null default now()
);
alter table workout_photos enable row level security;
drop policy if exists "fotos proprias" on workout_photos;
create policy "fotos proprias" on workout_photos for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Permissões (seu projeto não libera sozinho)
grant select, insert, update, delete on table workout_photos to authenticated;
grant select, insert, update, delete on table workouts to authenticated;
grant all on table workout_photos to service_role;
grant select, insert, update on table workouts to service_role;

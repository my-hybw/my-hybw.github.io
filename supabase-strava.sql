-- Rode no Supabase: SQL Editor > New query > Run
-- Guarda a conexão de cada pessoa com o Strava. Só a função do servidor lê esta tabela.
create table if not exists strava_links (
  user_id uuid primary key references auth.users on delete cascade,
  athlete_id bigint,
  access_token text not null,
  refresh_token text not null,
  expires_at bigint not null,
  last_sync bigint not null default 0
);
alter table strava_links enable row level security;

-- Permissão pra função do servidor (service_role) usar as tabelas.
grant usage on schema public to service_role;
grant all on table strava_links to service_role;
grant select, insert, update on table workouts to service_role;
grant select, update on table profiles to service_role;

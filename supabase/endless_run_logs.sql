-- Optional Endless balance telemetry.
-- Run after schema.sql. This table is intentionally write-only to players:
-- submitted runs can be reviewed in the Supabase Table Editor/SQL Editor,
-- while the public game client cannot read another player's telemetry.

create table if not exists public.endless_run_logs (
    user_id uuid not null references public.player_profiles (id) on delete cascade,
    run_id uuid not null,
    map_id smallint not null check (map_id between 1 and 12),
    submitted_wave integer not null check (submitted_wave >= 0),
    outcome text not null default 'defeat'
        check (outcome in ('defeat', 'abandoned', 'victory')),
    game_version text not null default '0.89',
    payload jsonb not null default '{}'::jsonb,
    submitted_at timestamptz not null default now(),
    primary key (user_id, run_id)
);

create index if not exists endless_run_logs_wave_idx
    on public.endless_run_logs (submitted_wave desc, submitted_at asc);

alter table public.endless_run_logs enable row level security;

grant insert on public.endless_run_logs to authenticated;

drop policy if exists "Players insert their own Endless telemetry" on public.endless_run_logs;
create policy "Players insert their own Endless telemetry"
    on public.endless_run_logs for insert to authenticated
    with check ((select auth.uid()) = user_id);

comment on table public.endless_run_logs is
    'Anonymous aggregate Endless run telemetry uploaded only after a player submits a leaderboard score. Review in Supabase; no player select policy is exposed.';

-- A flat view makes balancing queries easier in the SQL Editor without
-- exposing telemetry through the public API.
create or replace view public.endless_run_wave_stats as
select
    logs.run_id as run_log_id,
    logs.user_id,
    logs.run_id,
    logs.map_id,
    logs.submitted_wave,
    logs.game_version,
    logs.submitted_at,
    (wave.value ->> 'wave')::integer as wave,
    wave.value -> 'groups' as groups,
    (wave.value ->> 'starting_health')::integer as starting_health,
    (wave.value ->> 'ending_health')::integer as ending_health,
    (wave.value ->> 'starting_scrap')::integer as starting_scrap,
    (wave.value ->> 'ending_scrap')::integer as ending_scrap,
    (wave.value ->> 'enemies_defeated')::integer as enemies_defeated,
    (wave.value ->> 'leaks')::integer as leaks,
    (wave.value ->> 'reward')::integer as reward,
    (wave.value ->> 'upkeep')::integer as upkeep,
    wave.value -> 'roster' as roster
from public.endless_run_logs as logs
cross join lateral jsonb_array_elements(coalesce(logs.payload -> 'waves', '[]'::jsonb)) as wave(value);

revoke all on public.endless_run_wave_stats from anon, authenticated;

-- Example balancing query (run in the Supabase SQL Editor):
-- select * from public.endless_run_wave_stats
-- order by submitted_at desc, wave asc;

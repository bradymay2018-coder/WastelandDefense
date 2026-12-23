-- Daily Challenge leaderboard, podium history, and one-time completion rewards.
-- Run after schema.sql in Supabase Dashboard > SQL Editor. Safe to re-run.

create table if not exists public.daily_challenge_scores (
    user_id uuid not null references public.player_profiles (id) on delete cascade,
    challenge_date date not null,
    best_wave smallint not null check (best_wave between 1 and 15),
    health smallint not null check (health between 0 and 100),
    completed_at timestamptz not null,
    updated_at timestamptz not null default now(),
    primary key (user_id, challenge_date)
);

create table if not exists public.daily_challenge_trophies (
    user_id uuid not null references public.player_profiles (id) on delete cascade,
    challenge_date date not null,
    place smallint not null check (place between 1 and 3),
    earned_at timestamptz not null default now(),
    primary key (user_id, challenge_date)
);

create table if not exists public.daily_challenge_reward_events (
    user_id uuid not null references public.player_profiles (id) on delete cascade,
    challenge_date date not null,
    coins_awarded integer not null check (coins_awarded = 250),
    awarded_at timestamptz not null default now(),
    primary key (user_id, challenge_date)
);

create index if not exists daily_challenge_scores_rank_idx
    on public.daily_challenge_scores (challenge_date, best_wave desc, health desc, completed_at asc, user_id asc);

alter table public.daily_challenge_scores enable row level security;
alter table public.daily_challenge_trophies enable row level security;
alter table public.daily_challenge_reward_events enable row level security;

revoke all on public.daily_challenge_scores from anon, authenticated;
revoke all on public.daily_challenge_trophies from anon, authenticated;
revoke all on public.daily_challenge_reward_events from anon, authenticated;
grant select on public.daily_challenge_scores to anon, authenticated;
grant select on public.daily_challenge_trophies to authenticated;

drop policy if exists "Public can read daily challenge scores" on public.daily_challenge_scores;
create policy "Public can read daily challenge scores"
    on public.daily_challenge_scores for select to anon, authenticated
    using (true);

drop policy if exists "Players read their daily challenge trophies" on public.daily_challenge_trophies;
create policy "Players read their daily challenge trophies"
    on public.daily_challenge_trophies for select to authenticated
    using ((select auth.uid()) = user_id);

create or replace function public.submit_daily_challenge_score(
    p_challenge_date date,
    p_best_wave integer,
    p_health integer,
    p_completed_at timestamptz
)
returns table (accepted boolean, stored_wave integer, stored_health integer, rank integer)
language plpgsql
security definer
set search_path = ''
as $$
declare
    v_user_id uuid := auth.uid();
    v_today date := (now() at time zone 'UTC')::date;
    v_stored_wave integer;
    v_stored_health integer;
    v_completed_at timestamptz;
    v_rank integer;
begin
    if v_user_id is null then
        raise exception 'Sign in before submitting a Daily Challenge score.';
    end if;
    if p_challenge_date is null
        or p_challenge_date not between v_today - 1 and v_today
        or p_best_wave is null or p_best_wave not between 1 and 15
        or p_health is null or p_health not between 0 and 100
        or p_completed_at is null
        or p_completed_at > now() + interval '5 seconds'
        or p_completed_at < (p_challenge_date::timestamp at time zone 'UTC')
        or p_completed_at >= ((p_challenge_date + 2)::timestamp at time zone 'UTC') then
        raise exception 'Invalid Daily Challenge score.';
    end if;

    -- Serialize rank and podium assignment for each UTC challenge date.
    perform pg_catalog.pg_advisory_xact_lock(183563, pg_catalog.hashtext(p_challenge_date::text));

    insert into public.daily_challenge_scores as score
        (user_id, challenge_date, best_wave, health, completed_at)
    values
        (v_user_id, p_challenge_date, p_best_wave::smallint, p_health::smallint, p_completed_at)
    on conflict (user_id, challenge_date) do update
        set best_wave = greatest(score.best_wave, excluded.best_wave),
            health = case
                when excluded.best_wave > score.best_wave then excluded.health
                when excluded.best_wave = score.best_wave then greatest(score.health, excluded.health)
                else score.health
            end,
            completed_at = case
                when excluded.best_wave > score.best_wave
                    or (excluded.best_wave = score.best_wave and excluded.health > score.health)
                    then excluded.completed_at
                when excluded.best_wave = score.best_wave
                    and excluded.health = score.health
                    and excluded.completed_at < score.completed_at
                    then excluded.completed_at
                else score.completed_at
            end,
            updated_at = case
                when excluded.best_wave > score.best_wave
                    or (excluded.best_wave = score.best_wave and excluded.health > score.health)
                    then now()
                when excluded.best_wave = score.best_wave
                    and excluded.health = score.health
                    and excluded.completed_at < score.completed_at
                    then now()
                else score.updated_at
            end
    returning score.best_wave::integer, score.health::integer, score.completed_at
        into v_stored_wave, v_stored_health, v_completed_at;

    select 1 + count(*)::integer
    into v_rank
    from public.daily_challenge_scores as other_score
    where other_score.challenge_date = p_challenge_date
        and (
            other_score.best_wave > v_stored_wave::smallint
            or (other_score.best_wave = v_stored_wave::smallint and other_score.health > v_stored_health::smallint)
            or (
                other_score.best_wave = v_stored_wave::smallint
                and other_score.health = v_stored_health::smallint
                and (
                    other_score.completed_at < v_completed_at
                    or (other_score.completed_at = v_completed_at and other_score.user_id < v_user_id)
                )
            )
        );

    if v_rank <= 3 then
        insert into public.daily_challenge_trophies as trophy
            (user_id, challenge_date, place)
        values (v_user_id, p_challenge_date, v_rank::smallint)
        on conflict (user_id, challenge_date) do update
            set place = least(trophy.place, excluded.place);
    end if;

    return query select true, v_stored_wave, v_stored_health, v_rank;
end;
$$;

revoke all on function public.submit_daily_challenge_score(date, integer, integer, timestamptz) from public, anon;
grant execute on function public.submit_daily_challenge_score(date, integer, integer, timestamptz) to authenticated;

create or replace function public.award_daily_challenge_completion(p_challenge_date date)
returns table (coins_awarded integer, total_coins integer)
language plpgsql
security definer
set search_path = ''
as $$
declare
    v_user_id uuid := auth.uid();
    v_today date := (now() at time zone 'UTC')::date;
    v_awarded integer := 0;
    v_total integer;
begin
    if v_user_id is null then
        raise exception 'Sign in before saving a Daily Challenge reward.';
    end if;
    if p_challenge_date is null or p_challenge_date not between v_today - 1 and v_today then
        raise exception 'Invalid Daily Challenge reward date.';
    end if;

    insert into public.daily_challenge_reward_events as reward
        (user_id, challenge_date, coins_awarded)
    values (v_user_id, p_challenge_date, 250)
    on conflict (user_id, challenge_date) do nothing
    returning reward.coins_awarded into v_awarded;

    if v_awarded is not null then
        update public.player_progress as progress
        set coins = progress.coins + v_awarded,
            updated_at = now()
        where progress.user_id = v_user_id
        returning progress.coins into v_total;
    else
        v_awarded := 0;
        select progress.coins into v_total
        from public.player_progress as progress
        where progress.user_id = v_user_id;
    end if;

    if v_total is null then
        raise exception 'Player progress is missing for this account.';
    end if;
    return query select v_awarded, v_total;
end;
$$;

revoke all on function public.award_daily_challenge_completion(date) from public, anon;
grant execute on function public.award_daily_challenge_completion(date) to authenticated;

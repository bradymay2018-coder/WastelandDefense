-- Track deployed survivor usage for friend dossiers.
-- Run once after schema.sql. Safe to re-run.

alter table public.player_progress
    add column if not exists survivor_usage jsonb not null default '{}'::jsonb;

create or replace function public.record_survivor_deployment(p_survivor_id text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
    v_user_id uuid := auth.uid();
    v_survivor_id text := lower(trim(coalesce(p_survivor_id, '')));
    v_usage jsonb;
    v_previous integer;
begin
    if v_user_id is null then
        return '{}'::jsonb;
    end if;

    if v_survivor_id !~ '^[a-z0-9_-]{1,64}$' then
        raise exception 'Invalid survivor id.';
    end if;

    select coalesce(progress.survivor_usage, '{}'::jsonb)
        into v_usage
    from public.player_progress as progress
    where progress.user_id = v_user_id
    for update;

    if not found then
        return '{}'::jsonb;
    end if;

    v_previous := case
        when (v_usage ->> v_survivor_id) ~ '^[0-9]+$'
            then least((v_usage ->> v_survivor_id)::integer, 2147483646)
        else 0
    end;

    v_usage := jsonb_set(
        v_usage,
        array[v_survivor_id],
        to_jsonb(v_previous + 1),
        true
    );

    update public.player_progress
    set survivor_usage = v_usage,
        updated_at = now()
    where user_id = v_user_id;

    return v_usage;
end;
$$;

revoke all on function public.record_survivor_deployment(text) from public, anon;
grant execute on function public.record_survivor_deployment(text) to authenticated;

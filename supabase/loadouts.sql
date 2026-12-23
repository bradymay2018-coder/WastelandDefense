-- Account-synced loadout presets.
-- Run after schema.sql. Safe to re-run.

alter table public.player_progress
    add column if not exists loadouts jsonb not null default '[]'::jsonb;

create or replace function public.save_player_loadouts(p_loadouts jsonb)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
    v_user_id uuid := auth.uid();
    v_loadouts jsonb := coalesce(p_loadouts, '[]'::jsonb);
begin
    if v_user_id is null then
        raise exception 'Sign in before saving loadouts.';
    end if;
    if jsonb_typeof(v_loadouts) <> 'array' then
        raise exception 'Loadouts must be a JSON array.';
    end if;
    if jsonb_array_length(v_loadouts) > 12 then
        raise exception 'A player can save at most 12 loadouts.';
    end if;

    update public.player_progress
    set loadouts = v_loadouts,
        updated_at = now()
    where user_id = v_user_id;

    if not found then
        raise exception 'Player save not found.';
    end if;

    return v_loadouts;
end;
$$;

revoke all on function public.save_player_loadouts(jsonb) from public, anon;
grant execute on function public.save_player_loadouts(jsonb) to authenticated;

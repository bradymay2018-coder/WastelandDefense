-- Mystery recruit purchases. Run after schema.sql.
-- The allow-list mirrors the custom survivors currently shipped in custom-survivors.js.
create or replace function public.purchase_mystery_recruit(p_survivor_id text)
returns table(
    success boolean,
    result text,
    coins integer,
    unlocked_survivors text[]
)
language plpgsql
security definer
set search_path = ''
as $$
declare
    v_user_id uuid := auth.uid();
    v_progress public.player_progress%rowtype;
    v_survivor_id text := lower(trim(coalesce(p_survivor_id, '')));
    v_cost integer := 1000;
    v_refund integer := 500;
    v_new_coins integer;
    v_unlocked text[];
begin
    if v_user_id is null then
        return query select false, 'sign_in_required', 0, '{}'::text[];
        return;
    end if;

    -- Keep this allow-list in sync with the mystery-box-only survivors in
    -- custom-survivors.js. Starter survivors are intentionally excluded.
    if v_survivor_id not in (
        'selena', 'radhesh', 'rork', 'bas', 'knox',
        'nathan', 'gregory', 'william', 'noah', 'boomer'
    ) then
        return query select false, 'invalid_recruit', 0, '{}'::text[];
        return;
    end if;

    select * into v_progress
    from public.player_progress
    where user_id = v_user_id
    for update;

    if not found then
        return query select false, 'save_missing', 0, '{}'::text[];
        return;
    end if;

    v_unlocked := coalesce(v_progress.unlocked_survivors, '{}'::text[]);
    if v_progress.coins < v_cost then
        return query select false, 'insufficient_coins', v_progress.coins, v_unlocked;
        return;
    end if;

    if v_survivor_id = any(v_unlocked) then
        v_new_coins := v_progress.coins - v_refund;
        update public.player_progress
        set coins = v_new_coins, updated_at = now()
        where user_id = v_user_id;
        return query select true, 'duplicate_refund', v_new_coins, v_unlocked;
        return;
    end if;

    v_new_coins := v_progress.coins - v_cost;
    v_unlocked := array_append(v_unlocked, v_survivor_id);
    update public.player_progress
    set coins = v_new_coins,
        unlocked_survivors = v_unlocked,
        updated_at = now()
    where user_id = v_user_id;

    return query select true, 'unlocked', v_new_coins, v_unlocked;
end;
$$;

revoke all on function public.purchase_mystery_recruit(text) from public, anon;
grant execute on function public.purchase_mystery_recruit(text) to authenticated;

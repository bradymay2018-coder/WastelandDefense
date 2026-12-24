-- Apply after schema.sql. Career totals are private and have no currency or ranking effects.
create schema if not exists wd_career;
revoke all on schema wd_career from public, anon, authenticated;
grant usage on schema wd_career to authenticated;

create table if not exists wd_career.defender_careers (
    owner_id uuid primary key references public.player_profiles(id) on delete cascade,
    stats jsonb not null default '{}'::jsonb
);
create table if not exists wd_career.career_receipts (
    owner_id uuid references wd_career.defender_careers(owner_id) on delete cascade,
    event_id uuid not null,
    primary key(owner_id,event_id)
);
alter table wd_career.defender_careers enable row level security;
alter table wd_career.career_receipts enable row level security;
revoke all on wd_career.defender_careers, wd_career.career_receipts from public, anon, authenticated;

-- Serialize by account. Replaying the same offline event returns the latest save.
create or replace function wd_career.sync_defender_career(p_owner uuid, p_event uuid, p_patch jsonb)
returns jsonb language plpgsql security definer set search_path = ''
as $$
declare
    uid uuid := auth.uid();
    snapshot jsonb;
    k text;
    v jsonb;
    amount bigint;
begin
    if uid is null or p_owner is distinct from uid then
        raise exception 'Sign in with the owner of this save.';
    end if;
    if jsonb_typeof(p_patch) is distinct from 'object' or octet_length(p_patch::text)>32768 then
        raise exception 'Invalid career patch';
    end if;
    insert into wd_career.defender_careers(owner_id) values(uid) on conflict do nothing;
    select stats into snapshot from wd_career.defender_careers where owner_id=uid for update;
    if p_event is null or p_patch='{}'::jsonb then return snapshot; end if;
    insert into wd_career.career_receipts(owner_id,event_id) values(uid,p_event) on conflict do nothing;
    if not found then return snapshot; end if;
    for k,v in select key,value from jsonb_each(p_patch) loop
        if k !~ '^(xp|kills|damage|waves|deploy|outfit|mod|seen|boss|wins|streak)[.][a-zA-Z0-9_-]{1,64}$'
            or jsonb_typeof(v)<>'number' or v::text !~ '^[0-9]{1,10}$' then
            raise exception 'Invalid career entry';
        end if;
        amount:=v::text::bigint;
        if k like 'outfit.%' or k like 'mod.%' then
            if amount>2 then raise exception 'Unknown equipment'; end if;
        elsif k like 'streak.%' then
            amount:=greatest(amount,coalesce((snapshot->>k)::bigint,0));
        else
            amount:=amount+coalesce((snapshot->>k)::bigint,0);
        end if;
        snapshot:=jsonb_set(snapshot,array[k],to_jsonb(amount));
    end loop;
    update wd_career.defender_careers set stats=snapshot where owner_id=uid;
    return snapshot;
end;
$$;
revoke all on function wd_career.sync_defender_career(uuid,uuid,jsonb) from public, anon;
grant execute on function wd_career.sync_defender_career(uuid,uuid,jsonb) to authenticated;

-- Only the invoker wrapper is in the exposed API schema.
create or replace function public.sync_defender_career(p_owner uuid, p_event uuid, p_patch jsonb)
returns jsonb language sql security invoker set search_path = ''
as $$
    select wd_career.sync_defender_career(p_owner, p_event, p_patch);
$$;
revoke all on function public.sync_defender_career(uuid,uuid,jsonb) from public, anon;
grant execute on function public.sync_defender_career(uuid,uuid,jsonb) to authenticated;
notify pgrst, 'reload schema';

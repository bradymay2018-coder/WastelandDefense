-- Upgrade existing installations. Map IDs 1–6 keep their original records.
-- Only Endless uses the combined IDs. Campaign levels remain region-local.
alter table public.endless_scores
    drop constraint endless_scores_map_id_check,
    add constraint endless_scores_map_id_check check (map_id between 1 and 12);
alter table public.player_trophies
    drop constraint player_trophies_map_id_check,
    add constraint player_trophies_map_id_check check (map_id between 1 and 12);
alter table if exists public.endless_run_logs
    drop constraint endless_run_logs_map_id_check,
    add constraint endless_run_logs_map_id_check check (map_id between 1 and 12);

-- Keep existing function permissions, scoring rules and profile import logic.
-- Fail the migration if an installation has a different validation rule.
do $upgrade$
declare
    rule record;
    definition text;
begin
    for rule in
        select * from (values
            ('public.submit_endless_score(integer,integer)'::regprocedure,
             'p_map_id not between 1 and 6', 'p_map_id not between 1 and 12'),
            ('public.import_legacy_progress(integer,text[],smallint[],jsonb,text,text)'::regprocedure,
             $old$score.key ~ '^[1-6]$'$old$, $new$score.key ~ '^([1-9]|1[0-2])$'$new$)
        ) as rules(routine, previous_check, expanded_check)
    loop
        definition := pg_get_functiondef(rule.routine);
        if strpos(definition, rule.previous_check) > 0 then
            execute replace(definition, rule.previous_check, rule.expanded_check);
        elsif strpos(definition, rule.expanded_check) = 0 then
            raise exception 'Unexpected map check in %', rule.routine;
        end if;
    end loop;
end;
$upgrade$;

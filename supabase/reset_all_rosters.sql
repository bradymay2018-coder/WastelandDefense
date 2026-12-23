-- One-time administrative reset.
-- This removes all mystery-box recruits from every account while preserving
-- coins, campaign progress, Endless scores, trophies, and friend connections.
-- Run once in the Supabase SQL Editor, then do not run it again.

begin;

-- Mark the account as initialized so the one-time local-progress import
-- cannot put the old custom roster back after this reset.
update public.player_progress
set
    unlocked_survivors = array[
        'mason', 'james', 'cody', 'britney', 'zach', 'brady'
    ]::text[],
    legacy_imported_at = now(),
    updated_at = now()
returning user_id, unlocked_survivors;

commit;

-- Verify the reset after it runs:
select user_id, unlocked_survivors, legacy_imported_at
from public.player_progress
order by user_id;

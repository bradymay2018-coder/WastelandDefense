-- Allow accepted friends to view read-only roster and trophy summaries.
-- Run after schema.sql and daily_challenge.sql.

drop policy if exists "Players read their own progress" on public.player_progress;
drop policy if exists "Players and accepted friends read progress" on public.player_progress;
create policy "Players and accepted friends read progress"
    on public.player_progress for select to authenticated
    using (
        (select auth.uid()) = user_id
        or exists (
            select 1 from public.player_friendships friendship
            where friendship.status = 'accepted'
              and ((friendship.requester_id = (select auth.uid()) and friendship.addressee_id = user_id)
                or (friendship.addressee_id = (select auth.uid()) and friendship.requester_id = user_id))
        )
    );

drop policy if exists "Players read their own trophies" on public.player_trophies;
drop policy if exists "Players and accepted friends read trophies" on public.player_trophies;
create policy "Players and accepted friends read trophies"
    on public.player_trophies for select to authenticated
    using (
        (select auth.uid()) = user_id
        or exists (
            select 1 from public.player_friendships friendship
            where friendship.status = 'accepted'
              and ((friendship.requester_id = (select auth.uid()) and friendship.addressee_id = user_id)
                or (friendship.addressee_id = (select auth.uid()) and friendship.requester_id = user_id))
        )
    );

drop policy if exists "Players read their daily challenge trophies" on public.daily_challenge_trophies;
drop policy if exists "Players and accepted friends read daily trophies" on public.daily_challenge_trophies;
create policy "Players and accepted friends read daily trophies"
    on public.daily_challenge_trophies for select to authenticated
    using (
        (select auth.uid()) = user_id
        or exists (
            select 1 from public.player_friendships friendship
            where friendship.status = 'accepted'
              and ((friendship.requester_id = (select auth.uid()) and friendship.addressee_id = user_id)
                or (friendship.addressee_id = (select auth.uid()) and friendship.requester_id = user_id))
        )
    );

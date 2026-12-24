# Wasteland Defense · v0.90 campaign overhaul

Extract the entire ZIP, open the WastelandDefense folder and double-click **index.html**. This is the JavaScript browser game. Keep the Images folder and scripts beside the page. No build step or Java installation is required.

## First run

Choose **Campaign → Road to the Safe Zone → The Outskirts**. The first two missions use a fixed squad. Start with Mason and James near a bend. Cover a second turn with Cody so his grenades reach armored enemies. The gold trail shows how much road is in range. A unit with a support aura instead buffs nearby allies.

Click a survivor on the field to inspect their stats, upgrade them or change their target. You can move them for free between waves. Selling returns 75% of the total you invested. Auto-start waits three seconds between waves. Switching tabs pauses active combat. Open **?** for controls, reduced motion, sound and visual options.

| Key | Action |
| --- | --- |
| 1–6 | Choose a squad member |
| Space | Advance dialogue, start a wave or pause combat |
| U / M | Upgrade or move the inspected survivor |
| F | Cycle game speed |
| Escape / right-click | Cancel placement |

## Battlefield effects

The wave preview shows the same enemy equipment you see when paused. Each survivor upgrade changes their gear. A gold **CRIT!** marks a direct hit against a weakness of at least 1.5x. It uses the existing damage multiplier.

Open **? → Field guide** to switch off **Dynamic music** while keeping weapon sounds and ambience. **Master sound** mutes everything. **Reduce motion** disables camera shake, weather particles and animated walk cycles, and simplifies shots.

The local game uses `models.js` for sprite frames and equipment, `animations.js` for movement, `scenery.js` for the environment, `presentation.js` for wave and combat effects, and `soundscape.js` for synthesized audio. Keep these scripts with `index.html` when copying the game.

## Tactical runs

Campaign and Sandbox start with tactical rules enabled. Uncheck **Tactical rules** in the field guide before starting a run to use the original rules. Daily and Endless always use the original combat rules.

- Select a deployed survivor and choose **Upgrade** to compare the next tier. The first tactical upgrade commits that unit to Power or Reach. A second copy can use the other path. Pair the partners shown in Career within 155 pixels for a 6% attack bonus.
- Check the condition beside the live DPS meter before each wave. The wave preview includes burrowers, shield carriers and summoners. Enemies break through barricades and lose armor at 45% health. A summoner calls up to two extra enemies.
- Select **Mine** and tap an open road tile, or select **Strike** during combat and mark a target. Click the supply crate every third wave for 30 scrap and one of each order. Supplies belong to the whole squad. Esc cancels targeting.
- Click **DPS** during play or **Damage report** after a run to compare damage and kills, including sold units. The live meter samples the last second of combat.
- A standard gamepad uses the D-pad for menus, left stick for aiming, A to select, B to cancel, bumpers to cycle survivors, Y to upgrade, X to change speed, triggers for orders and Start to launch or pause a wave.

## Career and cloud saves

Open **Career** from the safehouse for the crew roster, achievements and bestiary. Equipment changes apply to future deployments. Mastery unlocks Tidewatch at 100 XP and Sunfall at 650 XP. Each deployed unit earns 10 XP per wave held, two per kill and one per 200 damage. Sandbox runs are excluded.

The configured Supabase project has the career migration installed. For a new project, apply `supabase/career.sql` once after `supabase/schema.sql`. See `supabase/README.md`. Guests have a separate local career. Signed-in saves queue on the current device while offline. Reconnect with the same account and open Career to sync. Check for **Cloud synced** at the bottom of the panel before clearing browser data. Career tracking starts with this version.

## Campaigns

Both regions have six operations of 15 waves. Wave 10 features a mini-boss and wave 15 features a boss with escorts. Clear waves 5 and 10 for 20 bonus scrap each. Leaks cost four scrap each up to a maximum penalty of 12 per wave. Clearing a campaign operation retains the original 100-coin reward.

Each victory earns one star for clearing, one for finishing with at least 70 HP and one for the operation-specific objective. Your best total on each map is saved. A Veteran clear also gets a VET mark. All maps remain accessible. The next-operation button takes you straight to the following squad screen.

| Setting | Starting scrap | Enemy health | Enemy speed |
| --- | --- | --- | --- |
| Story | Standard + 100 | 82% | 100% |
| Standard | 350–515 | 100% | 100% |
| Veteran | Standard | 112% | 103% |

## Developer notes

- **campaign.js** contains all 180 wave schedules, encounter pacing, per-map tuning, mission dialogue and bonus objectives. A space separates packs. S6K2 means six spiders followed by two skitters. The enemy codes are at the top of the file.
- **operations.js** handles objectives, the difficulty selector, debriefs and medals. **game.js** retains combat, accounts, recruitment integration, loadouts, scoring and the original non-campaign wave generators.
- **safehouse.js**, **scenery.js**, **field.js** and **frontier.css** handle the title art, terrain details, battlefield controls and layout.
- Your original shop, survivor builder, Supabase configuration and SQL reference files remain bundled. Opening the game requires no SQL changes. Accounts, career sync, the online shop and leaderboards require the live service and connectivity.
- Stars and Veteran badges are local to the current browser and account. Opening a copy at a different address may use separate storage. Legacy completion records contain only six level IDs, so the game treats those as Road to the Safe Zone clears. The original server can still associate Underworld rewards with the same numbered Road operation. The bundled server schema also limits online map IDs to 1–6. Independent cloud progress for both regions needs a backend migration.

## Repeat the balance checks

With Node.js installed, run these from the game directory.

```sh
node tests/balance.cjs 5 standard
node tests/balance.cjs 4 veteran
node tests/balance.cjs 3 story
node tests/balance.cjs 1 standard tactical
node tests/field.cjs
node tests/career.cjs
```

The first argument sets the number of seeded trials per strategy on each of the 12 maps. The harness runs the game's combat logic at 30 ticks per second without drawing, making network calls or editing saves. It checks pack contents, all 15 waves and the final boss for each map. If the game is refactored, update the source boundaries in tests/balance.cjs.

**Start only** spends the opening budget and stops. **Mixed** combines Mason, Cody, James and Britney. **Guns** uses Mason, Brady, Zach and Britney. **Mason** buys only Mason. **Focused** places the mixed squad on the highest-coverage tiles. The two introductory missions use their fixed roster. Purchases and upgrades happen between waves. These are deterministic comparisons of strategies, not estimates of human win rates.


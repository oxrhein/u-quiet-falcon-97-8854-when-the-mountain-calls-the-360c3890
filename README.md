[![make.fun](https://make.fun/badge/u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890.svg)](https://make.fun/c/u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890)
[![rank](https://make.fun/badge/u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890/oxrhein/u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890/rank.svg)](https://make.fun/c/u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890)
[![reward](https://make.fun/badge/u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890/oxrhein/u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890/reward.svg)](https://make.fun/c/u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890)

# EMBERHOLD — When the Mountain Calls: The ASCII Roguelike

Bram climbs 9 floors of the Hollow Mountain — 23 creatures, 31 relics, permadeath.

An original browser ASCII roguelike, drawn in code with no external assets. One
seeded mountain pass of nine connected regions, one `@` adventurer, one quest per
seed (recover the Ember Relic, break the Hollow Curse, or drive out Ghor the
Hollow Maw), one true clue on floor 2, gear that opens the way (Ember Lantern,
Climbing Rope, Ward Charm, Iron Pick, Brass Key), and a pass that changes behind
you on the way back down. Death ends the run, and the run reports its outcome.

## How to play

Open `game/index.html` in a desktop browser (or `node serve.ts`, then
http://localhost:8080). Move with arrows / WASD / HJKL, `.` waits, `Q` drinks a
Pine Tonic, `N` starts a new mountain. Attack by walking into a creature.
`?seed=N` fixes the mountain; `?shot=cover|encounter|return|end` stages a scene.

## Why ordinary encounters offer a real choice

Wolves hunt in packs and hit twice when a packmate is near; wisps drain max HP;
spiders web your feet; cultists and hawks strike from three tiles away. A
corridor is one tile wide, so falling back turns a 2-on-1 into two 1-on-1s —
but the pass behind you is where the rubble falls. Gear gates danger instead of
stats: dark ground, chasm bridges, a locked door and curse-stones each need the
right tool, and the tool is always found on the climb before the danger.

## Layout

- `game/src/data.js` — 23 creatures, 31 relics, 9 regions, 5 gear, 3 quests
- `game/src/rng.js` — seeded random numbers
- `game/src/world.js` — floor generation and the changed pass
- `game/src/game.js` — turns, combat, quest, permadeath
- `game/src/render.js` — ASCII map, HUD panel, log, end screens
- `game/src/shots.js` — deterministic screenshot scenes
- `game/src/main.js` — boot and keyboard input
- `main.ts` — hands game/ + screenshots/ + dossier.json to make.fun

Built for the make.fun bounty
[When the Mountain Calls: The ASCII Roguelike](https://make.fun/c/u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890).

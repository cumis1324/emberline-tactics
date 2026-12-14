# EMBERLINE: Ashes of the Nine Bells

Turn-based tactics on a burning floating cathedral. The Bellwardens defend the
great bells against the Cinder Choir across rooftops, stained-glass canals and
lava voids — with telegraphed enemy intent, so every enemy plan is shown before
it happens.

## Play

Open `game/index.html` in any desktop browser. No server, no network, no
install: one self-contained file (inline CSS/JS/SVG, WebAudio synth sound).

Optional deep links for screenshots/sharing: `?map=2`, `?map=3&diff=brutal`,
`?help=1`. A plain load always starts Map 1 on Standard.

## Systems

- **Grid tactics**: Dijkstra/BFS pathfinding with terrain costs; blue move
  range + red attack range shown together, hover path preview, damage/hit
  preview before you commit.
- **Initiative turn order**: units act by Initiative in the top bar; the
  gold-framed ACTIVE unit moves once and attacks/uses an ability once.
- **Enemy AI + intent**: enemies score targets (killable → wounded → nearest),
  pathfind into range, use abilities when ready, retreat below 25% HP (boss
  never retreats, summons Choirlings when wounded). The right panel telegraphs
  the next three enemy plans using the same planning code that executes them.
- **8 classes**: Warden (Shield Wall), Archer (Piercing Shot), Bellmage
  (Toll Nova AoE), Runner (Dash) vs Cinder Brute (Cinder Slam), Cinder Archer
  (Ember Volley), Ember Acolyte (Ember Hex), Choirmaster Vex (Doom Toll +
  summons). Every ability has a visible cooldown.
- **6 terrain types**: Stone Roof, High Ground (+1 ranged range, +15% hit),
  Stained Glass (+20% evade, +2 damage taken), Scaffold (cost 2), Lava/Void
  (impassable), Great Bell (heals Bellwardens / loses HP to Cinder occupants).
- **3 maps**: Rooftop of First Bell (10×8, 4v4), Stained-Glass Canal (11×8,
  5v6 bridge choke point), The Ninth Bell Burns (12×9, 5v7 + boss).
- **Win/Lose**: defeat the Choir (slay Vex on map 3) before the turn limit;
  lose if all Bellwardens fall, the limit expires, or Bell HP reaches 0.
  Victory/defeat screens with stats, Next Map and Retry.
- **Difficulty**: Story / Standard / Brutal scale enemy HP and damage
  (−25% / base / +30%).
- **Controls**: mouse (click move/attack, hover previews, buttons, selects)
  and keyboard (arrows or W/S/D cursor, Enter confirm, E end turn, A ability,
  U undo move before attacking, Tab/Q inspect ally, 1/2/3 maps, M mute,
  H help, Esc cancel). Tutorial strip on the opening frame + full help modal.
- **Feedback**: tile-by-tile movement, projectiles, hit flash/shake, floating
  damage numbers, phase banners, WebAudio synth (click/move/hit/bell) with mute.

## Tests

`node test-logic.mjs` — 47 logic tests (BFS blocking/costs, attack range
min–max, terrain modifiers, damage, cooldown, turn order, AI target choice,
win/lose incl. boss-kill and turn limit, difficulty scaling, spawn validity
on all 3 maps, deterministic opening frame). Exit 0 = all PASS.

## About this entry

Built for the make.fun bounty "best turn-based tactics game"
(`best-turn-based-tactics-game-20261213-1600`, $100 prize pool, 50 paid
places, free entry), which closed 14 Dec 2026 23:00 WIB. Final outcome:
unranked, $0 prize. Published here as a portfolio piece exactly as
submitted (entry commit `318a258`), minus the competition's internal
metadata. `main.ts` + `vendor/makefun-game.ts` are the make.fun hand-in
program that packaged `game/` and `screenshots/` into a dossier; the game
itself is the single self-contained `game/index.html`.

## License

MIT, see `LICENSE`.

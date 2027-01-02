# Slack Water

An original isometric survival shooter set in a sealed-off Troy, New York, where the Hudson stopped moving. It runs in a browser, on phones and computers, with no install.

**Status:** work in progress. A work of fiction: the landmarks are real, the people, groups and events are invented.

Code written with Claude, from the project owner's design and playtesting.

## Run it

Open `index.html` in a browser. There is no build step and nothing to install.

To play it at a public link, turn on GitHub Pages: **Settings > Pages > Deploy from a branch > main, / (root)**.

`python3 tools/build.py` makes the release at `dist/index.html`: every script, the page and both fonts in one file that opens with no connection. It leaves out the test room (`lab.js`); add `--lab` to keep it.

## Keeping your saves

Saves stay in the browser you play in, at the address you play from. They are never sent to GitHub. Clearing browsing data erases them.

1. Tap the round **i** on the title screen or in the bonfire window.
2. Get a backup file or copy a code, and keep it off that device.
3. On another device, browser or copy of the game, tap **i** and bring it back. It fills empty slots and never replaces a save.

If you play a downloaded copy, back up before switching to a newer one.

## How it is built

Plain JavaScript and canvas 2D, plus one WebGL shader for the portal ride. No framework and no recordings: sounds and music are synthesized with WebAudio. Streets, buildings, people and creatures are drawn in code as you play. Item pictures, cars, statues, fires and faction badges were also made with code, then baked to small images stored inside the scripts, so there are no separate image files. The only outside request is for two Google Fonts, with system fallbacks.

`modes.js`, `keys.js` and `sites.js` load before `game.js`, and most files added later load near the end.

The scripts are classic (not modules), share globals, and load in the order listed at the bottom of `index.html`. `core.js` loads first.

### Adding to the game

A feature lives in its own file and adds itself to the steps the game already takes:

```js
stepWorld.after(dt => { /* every tick */ });
startWorld.after(() => { /* new game or loaded save */ });
drawExtras.after((queue, visible) => { /* anything standing in the street */ });
updateHud.after(() => { /* the display */ });
```

`drawAir`, `drawLights`, `offerActions` and `drawDueArrows` work the same way. Hooks run in the order they were added; `before` hooks run first, newest first.

A new file goes into the list at the bottom of `index.html` and into `tools/modules.json`; the build stops if the two disagree.

### Overrides

Some features have to change what a step is given, or stop it: armor changes the damage passed to `hurt`, and an anomaly can cancel `doUse`. Those still save the old function and replace it with one that calls it, so the order of files matters. `hurt`, `hurtMe`, `die`, `think`, `openPanel` and `render` are the main ones. Always call through the name; do not keep an early reference.

### Known debts

- One shared global scope. ESLint is given the combined list of names, so an undefined or clashing name is an error, but nothing is private to a file.
- Many short names in the drawing code (`X` is the canvas, `L` the light, `Q` a point on the body), and long functions in `iso.js`, `figures.js` and `game.js`.

### Checks

```
npm install
npm run lint          # undefined names, dead code, loose comparisons
npm run format        # Prettier
npm test              # plays the game headless; fails on any error, thrown or caught
python3 tools/build.py --test && BUILD=1 npm test   # the same tests on the one-file release
node tests/compare.js <before> <after>   # did a refactor change a single pixel?
```

Anything caught on purpose goes through `oops(error, where)`, which counts it for the tests instead of hiding it.

| File | What it does |
| --- | --- |
| `tuning.js` | One place to change a number after release; `boot.js` applies it last |
| `core.js` | Hooks, error reporting, and saving to the browser |
| `turn.js` | Screen size, touch coordinates, turning the game sideways or upright |
| `data.js` | Factions, guns, suits, items, recipes, hazards, creatures |
| `art.js`, `emblems.js` | Item drawings (SVG) and faction emblems |
| `city.js` | Street plan, bridges, neighborhoods, landmarks |
| `game.js` | World generation, simulation, AI, combat, ground painting |
| `foley.js` | Headgear and synthesized item sounds |
| `sense.js` | Backpacks, long-range stance aim, off-screen cues, timed item use |
| `stash.js` | Tiered stashes, tools and recipes |
| `earth.js` | What the ground is made of: a repeating sheet for each surface, and how one runs into the next |
| `figures.js` | Isometric projection, skeletal people and creatures |
| `flesh.js` | People as lit surfaces: meshes, a depth buffer, shading for skin, hair, cloth and leather |
| `faces.js` | Heads: skull, face, eyes, the 14 hairstyles, beards |
| `limbs.js` | Arms, hands, legs, boots and the trunk |
| `gear.js` | Extra armor and helmets, technician upgrade trees |
| `light.js` | Light map, ray-cast shadows, weather, adaptive resolution |
| `iso.js` | Scene drawing and render caches |
| `cover.js` | Stance, strafing, cover |
| `ui.js`, `inv.js`, `map.js` | Panels, trading, HUD, input, grid inventory, zoomable map |
| `start.js`, `menu.js` | New-game menu, title screen, music, tutorial |
| `systems.js`, `works.js` | Melee, skinning, jobs, levels, shelves, breakables |
| `shots.js` | Gunfire: a voice for every gun, worked out sample by sample |
| `tunes.js` | The title music: plucked strings worked out sample by sample, two pieces, and whose turn it is |
| `turrets.js` | The three-barrel guns beside every way into a base |
| `lots.js`, `cars.js` | Where cars were left and which way they face; what they look like |
| `bend.js` | Anomalies beside a building bend up its wall |
| `hover.js` | On a phone, the crosshair over a cover arrow takes you there |
| `shelf.js` | Searching a bookshelf: books tumbling out of the ring |
| `kindle.js` | Fire pits away from the bases: which have wood, putting five pieces in, and their pictures. Numbers are in `PIT_` |
| `chart.js` | The body on the HUD, drawn like a river pilot's chart |
| `read.js` | What people left behind, as a screen, a typed page or a notepad. Its two fonts are cut from Comic Relief (SIL Open Font License) and TeX Gyre Cursor (GUST Font License) by `tools/art/lore-fonts.py` |
| `flock.js` | Pigeons and crows, and what scares them |
| `tempest.js` | The Turn: lightning, thunder and creaking walls |
| `lab.js` | A room for looking at everything and trying fights |
| `begin.js` | The Start button's choices: with tutorials, without, and without asking again |
| `leaf.js` | Doors as things: they swing when leaned on and come apart when shot |
| `carve.js` | Carved timber, barriers, the mooring, bridge decks and frames of moving things, as data |
| `timber.js` | Logs and barriers, bridges over the creeks, what an anomaly does to things standing in it, drifting silt, the Stray Charge |
| `posts.js` | Who works at a base: taking cover, being replaced, and bases that change hands |
| `moor.js` | The moorings: the crystal machine in every yard, its light, arcs and hum |
| `layers.js` | What stands in front of what: people and loot are checked against the footprint of everything beside them |
| `floors.js` | Walking between floors: the camera on the stairs, drawing the street and two storeys at once, followers |
| `haul.js` | Trophies, trinkets, three creatures, the base chest, quick strip and sell |
| `vital.js`, `camp.js` | Body figure and death screen; bonfires, ten save slots, stash schedule |
| `crew.js` | Ranks, talking, barter, hired crew |
| `yard.js` | Searchable cars, scrap, stash looks, sleep, medic stock |
| `grit.js` | Difficulty curve, fairness rules, creature habits, pose caches |
| `pad.js` | Xbox controller |
| `keys.js`, `desk.js` | Key bindings and their on-screen names; mouse and keyboard play, sensitivity, the settings page |
| `keep.js` | Save backups, the help window behind each "i", the studio splash |
| `places.js`, `folk.js` | Three-floor bases, leaders, buildings to buy, landmarks, outcast camps; what people do all day |
| `wound.js`, `brawl.js`, `forage.js` | Injuries and concussion; parries and knives; medicines, herbs and the scrap bag |
| `weird.js`, `void.js` | Small snags, chain reactions and silt; the Hollow, the Quiet and Vacants |
| `gates.js`, `storm.js` | Portals between bases; rain and thunder |
| `mind.js` | P/S (pain and sanity) |
| `relay.js` | Drift crystals, the Psychic Relay, magic and its page |
| `ecto.js` | What a Vacant leaves: the ectoplasm, the sac and the Vesper crystal |
| `hand.js`, `stand.js`, `bench.js` | Ammo switching and item cards; running to cover and volume; repair kits, junk and crafting |
| `tips.js`, `fit.js` | Pop-up tips, full map, patch number; loot screen sizing |
| `show.js` | Chest, bag and altar art, lead tins, the splash hymn and the credits |
| `decor.js`, `rooms.js` | Faction looks, furniture, base layouts and stairs |
| `grip.js` | Loot strip, selling cursor, dodge tip |
| `survey.js` | The ground on the map: tree crowns, fields, contours, roofs, water |
| `room.js` | The pack page on big and ultrawide monitors |
| `masters.js`, `robes.js` | The eight portal masters and their pictures |
| `tipart.js` | Pictures on the tutorial cards |
| `marks.js` | Side-of-screen markers, portal map, money notices, controller stance (laser, crosshair, picking cover) |
| `armory.js`, `smith.js` | More guns and the tiers; the smith at each base |
| `suits.js` | Armor layers, exosuits, power armor, kits and batteries |
| `modes.js`, `ways.js` | Difficulty settings; choosing one, Hardcore saves and death messages |
| `hard.js` | Enemy aim, flanking, grenades, alarms and wounds |
| `silt.js`, `sites.js` | The Siltlands and the eastern map; the newer landmarks |
| `wild.js`, `turf.js` | Silt crabs, boars, job targets and turn-ins; hostile territory warnings |
| `claims.js`, `cues.js`, `lamp.js` | Whose loot a body is and the ammo kit; jam and reload prompts; the Lamplighter |
| `school.js`, `glide.js` | The playable tutorial; menu movement |
| `temper.js` | Faction patience, the stance icon, the target crosshair |
| `patina.js` | Weathering and relief for the whole world, flames, trees |
| `prints.js`, `gloss.js`, `badges.js` | Baked item pictures, how they are shown, faction badges |
| `casts.js`, `robe.js` | Baked cars, fires, stick piles, statues, trolley, ambulance and bags; the tutorial guide, the supply crate and your chest |
| `river.js` | River, ponds, falls, bridges and the roads under them |
| `songs.js` | Ambient music, played by the game's own synthesizer |
| `apart.js`, `ease.js` | Take-apart and sorting animation, parts flying to their stack; menu fades, the backpack swing, the map pop-out, loot flying to you |
| `belt.js`, `finer.js` | Gear, belt and chest items gliding to their new place; menus that resize smoothly, bush leaves, the knife icon |
| `plates.js`, `till.js` | Baked button plates; money effects for buying, selling and job pay |
| `kits.js`, `mkeys.js` | What a kit offers when you choose it, double-click to buy; keyboard shortcuts in menus |
| `smack.js`, `fell.js` | Hitting with the gun; the death scenes |
| `paths.js` | Finding a way round buildings and anomalies |
| `shade.js` | Shadows cast in the shape of the body, and filling empty quick slots |
| `shacks.js` | The Detachables' camp in Frear Park |
| `ride.js` | The portal ride, a WebGL shader. `gates.js` keeps a canvas version for devices without WebGL or with reduced motion |
| `adrift.js`, `props.js`, `scenes.js` | Baked pictures: floating formations, footlocker and scrap, loading scenes |
| `pace.js` | Frame pacing, the camera between pixels, readout size |
| `body.js`, `rush.js`, `elite.js`, `rider.js`, `raids.js` | People and creatures making room for each other; red-flash charges; Elite Guards; hog riders; base raids |
| `rural.js`, `town.js`, `edge.js`, `roofs.js`, `spray.js`, `doors.js` | Country lanes; the city's crooked streets; land past the map; roofs; graffiti; doors |
| `snagart.js`, `water.js`, `rain.js`, `sky.js`, `steel.js`, `cool.js` | Anomaly art, water, rain and its song, birds and sky, metal, extra detail |
| `reload.js` | Every reload: one plan for where the gun tips, what each hand does, when rounds go in and when each sound is due |
| `clack.js`, `attach.js`, `wreck.js`, `moments.js` | Reload sounds; silencers and scopes; breakable scenery; holstering, job-done and level-up moments |
| `idle.js`, `undo.js`, `worn.js`, `handy.js`, `guide.js` | What people do at base; taking apart and leader quests; loot screen equipment; menu habits; tutorial highlights |
| `codex.js`, `mirror.js`, `bits.js`, `load.js`, `news.js` | Lore finds, the look editor, flying parts, loading, patch notes |
| `net.js`, `emote.js` | Co-op for up to four over WebRTC with no server (invite and reply codes); the gesture wheel |
| `feats.js`, `engrave.js` | Achievements and the engraver who sells cosmetics |
| `carved.js` | Furniture and monuments carved in 3D and baked |
| `mirror.js` | The character screen, drawn with the same `person()` the street uses |
| `flymap.js`, `fair.js`, `dress.js` | The map gliding to a job; kill jobs that wait for you; the bandage button |
| `seats.js`, `strays.js` | People sitting, reading, eating and smoking; outcasts abroad and hunting parties |
| `beasts.js`, `vermin.js` | Creatures carved in 3D and baked as pictures from every side; rats, mice and squirrels |
| `gore.js`, `fog.js`, `radio.js` | Blood on the glass and the heartbeat; fog; the radio in each base and its songs |
| `litter.js`, `lead.js` | Crates, opened and unopened; map arrows for the first job |
| `seam.js` | The disassembly tool: its slot, 50 charges, batteries, and what it takes apart |
| `zoom.js` | Zooming the camera in play: mouse wheel, keys and a two-finger pinch |
| `tags.js` | Names over people: shown close by or in a fight, faded in and out |
| `notice.js` | Messages along the top edge; repainting after a graphics restart; what the game was doing if it was cut off |
| `boot.js` | Start-up |

## Worth a look

- **Upper floors** are real rooms kept far off the street map, with the same footprint as the ground floor. `floors.js` hides that: `drawFloors` draws the street, your floor and (mid-climb) the next one as separate scenes, each with its own light map, and `shiftFloor` swaps coordinates at the top step, where both views are identical.
- **The map is fixed**, generated from a seed. Only breakables and sticks are reshuffled for each new game (`scatter` in `works.js`).
- **Lit buildings are cached** as sprites and repainted only when their light changes (`drawBox` in `iso.js`).
- **Bullets have height.** They stop at walls, trunks, tall landmarks and the Approach stairs (`stopsAt` in `game.js`).
- **Gunshots** are generated sample by sample in slices between frames (`shotMaker` in `works.js`).

## Art tools

`tools/art` holds the scripts that made the baked pictures: a small C ray marcher (`sc.c`) for vehicles, statues, fires, bags, the guide, the crate and the chest, a Python script for the button plates (`plates`), and canvas scripts for items, badges and the cover. `loading` builds and lights the title picture, the studio card's room and the thirty loading scenes in Blender (`render.py`), then packs them into `scenes.js` and `index.html` (`pack.py`); it replaces `places.c` and the older cover scripts. They are kept for reference. Their paths point at the original workspace, and the game does not need them.

## Known limits

- Tested with simulated touch, mouse, keyboard and controller input in Chromium. Real phones, Safari and Firefox have had little automated testing.
- There are no accounts and no server; co-op connects players directly. Saves live in the browser's local storage (ten slots), with a second copy in IndexedDB.

# The Forbidden Equation

An apprentice descends into a fractured observatory with a gauntlet that can alter matter. Make ice bridges, send currents through canals and break the Regulator's shield in a five-chamber pixel adventure. The Testing Vault unlocks every term immediately.

[Download the standalone HTML](dist/the-forbidden-equation.html) using GitHub's download button and open the saved file in a modern browser. On Android, choose a browser from the file manager and turn the phone sideways. Everything runs locally, including the original synthesized sound effects. Browser security settings and Android file handlers can restrict local HTML or storage. A storage warning means the session works until you close it.

![The Intake Hall](evidence/intake.png)

## Storm Gardens and material physics

Choose **Storm Gardens** at the title for a standalone greenhouse challenge. It starts fresh, unlocks all terms and leaves your campaign checkpoint alone. The Field Guide has a Physics page. Log tracks reactions during the challenge and in Sandbox.

![The lightning rod in Storm Gardens](evidence/lightning.png)

* Connect the open ring in the copper track. Hold the gold plate to feed it water, cast Water at the ring, or aim a Focus Force bolt north from directly below the silver crate. Spark the purple rod or wait for the six-second lightning cycle. The eastern wire is shielded against direct spells.
* Try another conductor. A wet creature in the gap can carry charge between the contacts. The player can also complete a circuit and suffer the shock. Iron conducts dry and becomes magnetic for a short time, attracting nearby iron crates and Copper Wardens.
* Clear the guardians and leave through the eastern arch. Cross the river on ice or explore the south bank for a steam-powered shortcut.
* In **New game**, start with slot 4. Cast Heat into the little blue pocket marked by three gold strokes above and right of the apprentice. Confined steam breaks the adjoining cracked stone to reveal a memory.
* In **Sandbox**, fire a Focus Force bolt east into the silver crate beside the cracked wall. Try pushing wood across deep water, carrying fire to oil or knocking a second crate forward. An iron crate has mass 2.3 compared with 1.6 for wood. Wood floats, burns and can be doused.

## Start playing

Open **Help** from the title or pause menu for the illustrated Field Guide. Tap a topic or use Left and Right. Back or Esc returns to the same menu. The game stays paused while you read.

Click or tap the blue basin with Water selected. Switch to Cold and aim between the two columns of dark water. Walk over the ice. Use Spark on the brass relay across the channel. Clear the guardians and head east. Pause gives a hint for the current room. Follow the gold arrow to find a distant objective. Green crosses restore health and mana. Gold shards restore health once per visit and reveal a fragment of the order's story.

| Action | Desktop | Touch |
|---|---|---|
| Move | WASD or arrows | Left stick |
| Cast | Click a point or hold to repeat | Tap a point or drag the right stick and release. Tap the stick for automatic targeting |
| Dash | Space with movement or facing | Double arrow |
| Select equation | 1–4 | Tap an icon |
| Edit selected equation | E, arrows to edit, Enter to equip | Book, choose one term per row, Equip |
| Pause or cancel | Esc | Pause or Cancel |
| Settings | Gear at title or pause menu | Same |

The book pauses combat. Starter slots hold Water, Cold, Spark and Heat. The archive unlocks Orb and Focus, the furnace adds Force and Spread, and the lab adds Ward and Sustain. Equip Force over a slot of your choice. You can always rebuild a previous spell. Retry restores the current room, including enemies, materials and health. Continue uses the latest chamber entrance and saved slots. Starting a fresh campaign replaces that checkpoint after confirmation. Sandbox has separate slots and never overwrites campaign progress.

## Try these experiments

* In Sandbox, fill the small dry basin near spawn. Freeze it, step on it and use Heat. When a deep cell thaws under a body the game moves it to the nearest free floor.
* From spawn, cast Spark at the right edge of the shallow pool above the basin to reach the relay across the canal. Reset, freeze both columns at the junction, then spark the shallow pool again. Ice breaks the route. Metal remains conductive.
* Ignite the oil south of spawn, then douse it. Wait for an adjacent patch to burn to ash and try lighting that spent patch again. Heat on water makes a short-lived scalding cloud.
* Cross the canal and aim east along the brass track. A Focus Force bolt pushes the crate farther than a standard one. Park it on the plate or stand there yourself. A crate also blocks incoming embers.
* For a sliding crate, create a puddle in front of the crate, freeze it and push. Compare the resting position with a dry push after Reset. Ice reduces the same drag that slows the apprentice and monsters.

Use Log in the vault to watch reactions. Pause offers Reset lab and Summon. In the final chamber, spark a relay or linked metal to expose the core for six seconds. Move sideways during the dotted warning and dash through the volley. The shield reduces damage but you can always damage the core.

## Build and test

Use Node 24. No package installation is required to build or run the simulation tests.

```sh
node build.mjs
node --test tests/*.test.mjs
```

The build joins the local modules in dependency order, removes their static imports and named export prefixes, checks syntax and inlines script and CSS in one HTML document. Keep imports semicolon-terminated. GitHub Actions checks the committed bundle and uploads the file when a run succeeds.

For browser evidence, install Playwright as a development tool, then use its Firefox build and a system Chromium. Set CHROME if Chromium is outside /usr/bin/chromium.

```sh
npm install --no-save --package-lock=false playwright@1.62.1
npx playwright install firefox
node tests/browser.cjs
node tests/gardens.cjs
```

The browser suite accepts --desktop or --mobile and writes screenshots under evidence. See [verification and limitations](TESTING.md) for the measured results and reproduction details.

## Design and implementation

* src/fields.mjs contains the grammar and the material grid. Movement runs at 60 Hz and fields at 10 Hz. Neighbor transfers accumulate in separate buffers. Liquid capacity is five units per tile. A standard dose adds up to 1.45 water, removes 66 heat, adds 84 heat, seeds 12 charge or imparts 29 velocity units divided by mass. Water freezes at −24 and melts at +4. Steam forms from 54. Charge needs 0.18 liquid or metal and loses one unit per tile. A pulse visits at most 96 nodes. The frontier caps at 320.
* Bolt travels up to eight tiles, Fan reaches 4.3, Orb travels up to six then waits 38 ticks and Ward pulses around the cast origin. Focus narrows radius and multiplies dose by 1.65. Spread increases radius by 48% and delivers 62% per cell. Sustain prepays three emissions at 76% each, 22 ticks apart. Baseline costs are 9, 14, 17 and 15 mana. The builder and runtime share the same calculation.
* src/game.mjs handles bodies, enemies, movement, line of sight, attacks and progression. src/rooms.mjs defines material layouts. Only the current room simulates. The versioned local save stores room, completion, quick slots and settings. Unlocks follow the room number.
* src/pixels.mjs, art.mjs, scene.mjs and vista.mjs draw the scenery, sprite matrices, effects and title lettering locally. A cached floor, integer drawing and nearest-neighbor scaling keep pixels sharp. src/client.mjs handles inputs, audio, UI and the capped frame loop. Low reduces particles, glow and ambient detail. High adds more particles without changing the simulation.

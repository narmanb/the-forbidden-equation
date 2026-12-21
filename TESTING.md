# Release checks

The release was built with Node 24.22.3 on Linux. The standalone file is 127,753 bytes. The test programs are in [tests](tests). The [README](README.md) gives setup and commands.

## Expanded physics

The 22 Node tests include nine new cases in tests/physics.test.mjs. They check confined versus vented steam, momentum transfer and impact damage, material mass and flotation, fuel ignition and dousing, magnetic attraction and decay, and three ways to complete the garden circuit. The wet and dry creature comparison uses a staged encounter. A separate player script clears the Gardens from entry to exit using the standard spells.

Run node tests/gardens.cjs for a Firefox offline check of the title entry, Water and Spark, lightning capture, retry, preserving a campaign save and breaching the Intake wall. The original campaign runner now aims at crates in its lane and approaches the Regulator from farther east to avoid the conductive pool.

The simulation uses tile contacts and local rules. Pressure depends on steam quantity and three blocked sides, including ice. Breakable masonry is marked with gold cracks. Wood floats on deep tiles and iron stops at the bank. Magnetism is a short pull with a four-tile range. Storm Gardens is a single standalone challenge. It does not save progress, and the proposed branching campaign and discovery journal remain future work.

## Automated results

The Field Guide checks cover both menu entry points, keyboard navigation, returning to pause without advancing a tick, and all six pages fitting at 800×360 with touch controls. See the [desktop](evidence/guide.png) and [phone](evidence/guide-touch.png) captures.

| Check | Reproduction and observed outcome |
|---|---|
| SYS-01–08 | Pass. Inject on opposite sides of stone, freeze and melt, interrupt a circuit with a dry, frozen or evaporated link, ignite and douse fuel, scald with steam and move liquid and crates. The finite mass checks include measured additions and evaporation. Recessed channels keep dry gaps from refilling. |
| SPELL-01–03 | Pass. Cast all 80 equations in fresh labs. Check mana against preview, bounded finite state, different geometries, cooldown and rejection when depleted or dead. The browser also checks that time stops in the book. |
| COM-01–03, MAP-01 | Pass. Observe each tell before damage, intercept an ember with a crate, compare wet and dry shock, die and retry, trigger the plate with either a body or a crate and complete all five chambers in order. |
| INPUT-02, BUILD-01 | Pass in Playwright Firefox 153.0 at 1280×720 with networking disabled. Open the actual file URL, start and cast, edit with keys, pause and enter Sandbox. A second run advances the bundled animation callback with a controlled clock and synthetic keyboard and pointer events from the route script. The player reached the ending with 32 HP. This automation can aim outside the viewport and does not measure human difficulty or playtime. |
| SAVE-01 | Pass. Change a slot and quality, switch to Sandbox, reload and continue. Verify campaign settings, corrupt the stored JSON and reload. A separate opaque-origin Chromium session verified the storage warning and continued play. |
| INPUT-01, UI-01–02 | Pass for the exercised cases. Chromium 156.0.8078.79 loaded the same HTML bytes via setContent offline because the system browser blocks file URLs. At 800×360 and 2× DPR use real browser touch dispatch to move, aim, release, dash with both sticks active, then cancel. Rotate to 390×844, verify pause and rotate prompt, resume at 915×412 and check minimum button dimensions. Firefox also exercised blur and a simulated fullscreen rejection. Neither browser requested external resources. |
| PERF-01 | Pass for simulation bounds. 3,600 steps with repeated fuel, water, charge and sustained wards took 201 ms in one headless Node run. The test checks a 320-entry electrical frontier, 80 shots, 40 zones and finite fields. No rendering is included in this timing. |

A separate paired lab check put the apprentice at (14.5, 10.5) facing east. Cast Water and Cold toward (17, 10.5), 30 ticks apart, then a standard Force bolt at the crate. After 30 ticks the crate reached x = 19.27 versus 18.90 dry. This follows from drag on ice. No special crate recipe is involved.

## Visual inspection

Reviewed actual screenshots at native and enlarged scales. The room comparison shows the five locations and vault. The reaction sequence reads across each row, from Water to Cold to Heat to Spark. The last frame registered 11 charge units. The boss image shows the spread warning and damage numbers. The atlas shows the four player facings, creatures, attack poses and hit tint. The 800×360 builder fit without vertical scrolling. Reviewed the phone captures after the multi-touch check.

[Chambers](evidence/chambers.png) · [Reactions](evidence/reactions.png) · [Native pixels](evidence/native.png) · [Sprites](evidence/sprites.png) · [Builder](evidence/builder.png) · [Touch](evidence/touch.png) · [Ending](evidence/ending.png)

## Remaining validation and limitations

No physical Android or Retroid, native APK, gamepad, hardware audio review, successful fullscreen transition or sustained mobile frame-rate test. The 60 FPS target and 30 FPS fallback remain goals. No human first-play duration study was run. The five compact rooms can be completed considerably faster than 15–25 minutes with the solutions known. Combat animations use layered poses, movement and hit flashes with particle bursts for defeat. The boss uses fixed conduits, changing pulses and volleys. Saves restore chamber entrances and depend on browser storage. Portrait prompts rotation. Next priority is a timed phone playtest for thumb reach, targeting, heat balance and readability of the last volley.

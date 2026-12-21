# Implementation plan
Start from d811ca5. Build a dependency-free Canvas game with rooms expressed in tile coordinates, fixed 60 Hz movement, bounded 10 Hz material updates and a separate pixel renderer. Use authored pixel stamps plus procedural passes for surfaces and animation. Share one simulation between the browser and Node. Inline local modules in a classic script so file URLs work.

1. Implement finite fields, spell grammar and actors. Use node --test tests/*.test.mjs for headless regressions.
2. Build five connected chambers and a repeatable test lab. Pair each discovery with a use and restart at room boundaries.
3. Render native pixel art, effects and responsive controls. Bundle with node build.mjs.
4. Exercise the single file with node tests/browser.cjs using Chromium and Playwright, review captures, tune and document.

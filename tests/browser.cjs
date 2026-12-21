const { firefox, chromium } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const { pathToFileURL } = require('node:url');
const file = 'dist/the-forbidden-equation.html';
const url = pathToFileURL(file).href;
const errors = [],
  requests = [];
const watch = (page) => {
  page.on('pageerror', (e) => {
    errors.push(e);
    console.error(e);
  });
  page.on('request', (r) => {
    if (!r.url().startsWith('file:') && !r.url().startsWith('data:')) requests.push(r.url());
  });
  page.setDefaultTimeout(5500);
};
const path = (name) => 'evidence/' + name + '.png';
const snap = (page, name) => page.screenshot({ path: path(name), scale: 'css' });
const press = (page, k) => page.locator('[data-act="' + k + '"]').click();
const exportCanvas = async (page, name, fn) => {
  const data = await page.evaluate(fn);
  fs.writeFileSync(path(name), Buffer.from(data.split(',')[1], 'base64'));
};
async function desktop() {
  const b = await firefox.launch();
  try {
    console.log('Firefox', b.version(), 'offline file');
    const page = await b.newPage({ offline: true, viewport: { width: 1280, height: 720 } });
    watch(page);
    await page.goto(url);
    await page.waitForTimeout(300);
    await snap(page, 'title');
    await press(page, 'help');
    await page.keyboard.press('ArrowLeft');
    assert.equal(await page.locator('.entry').count(), 5);
    await snap(page, 'guide');
    await page.keyboard.press('Escape');
    await press(page, 'new');
    await page.waitForTimeout(350);
    await page.mouse.click(527, 360);
    await page.waitForFunction(() => game.pool.filled && !game.p.cd);
    await page.keyboard.press('2');
    await page.mouse.click(775, 360);
    await page.waitForFunction(() => game.grid.at(10, 9).ice > 0);
    await page.keyboard.down('d');
    await page.waitForFunction(() => game.p.x > 5.2);
    await page.keyboard.up('d');
    await page.keyboard.press('e');
    const tick = await page.evaluate(() => game.time);
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('ArrowRight');
    assert.equal(await page.evaluate(() => game.time), tick);
    await page.keyboard.press('Enter');
    assert.equal(await page.evaluate(() => game.slots[1][1]), 1);
    await page.keyboard.press('Escape');
    const paused = await page.evaluate(() => game.time);
    await press(page, 'help');
    await press(page, 'page3');
    await press(page, 'back');
    assert(await page.evaluate((t) => mode === 'pause' && game.time === t, paused));
    await press(page, 'settings');
    await press(page, 'quality');
    await press(page, 'back');
    await press(page, 'sandbox');
    await press(page, 'log');
    await page.waitForFunction(() => game.sandbox);
    await page.reload();
    await press(page, 'continue');
    assert(await page.evaluate(() => game.level === 0 && game.slots[1][1] === 1 && settings.quality === 2));
    await page.evaluate(() => localStorage.setItem(keyName, 'bad'));
    await page.reload();
    assert.match(await page.innerText('#warning'), /Unreadable/);
    await press(page, 'new');
    await page.evaluate(() => {
      document.documentElement.requestFullscreen = () => Promise.reject(new Error('denied'));
    });
    await press(page, 'fullscreen');
    assert.match(await page.innerText('main'), /unavailable/);
    await page.evaluate(() => window.dispatchEvent(new Event('blur')));
    assert.equal(await page.evaluate(() => mode), 'pause');
    await press(page, 'play');
    await page.close();
    console.log('Desktop controls, saves, denied fullscreen and blur passed');
    // Use the real bundled frame callback with a deterministic clock for replay.
    const r = await b.newPage({ offline: true, viewport: { width: 1280, height: 720 } });
    watch(r);
    await r.addInitScript(() => {
      window.requestAnimationFrame = (f) => {
        window.advance = f;
        return 1;
      };
    });
    await r.goto(url);
    const route = (await import('./route.mjs')).route;
    await r.evaluate((code) => {
      window.agentRoute = eval('(' + code + ')');
      // Step the animation loop at 60 Hz without sleeping or editing the world.
      window.nextFrame = () => advance(before + 1000 / 60 + 0.00001);
      window.act = (name) => document.querySelector('[data-act="' + name + '"]').click();
      window.key = (code, down = true) =>
        window.dispatchEvent(new KeyboardEvent(down ? 'keydown' : 'keyup', { code }));
      window.clickAt = (target) => {
        const args = {
          pointerId: 1,
          pointerType: 'mouse',
          button: 0,
          bubbles: true,
          clientX: ((target.x * 24 - camera.x) * innerWidth) / screenCanvas.width,
          clientY: ((target.y * 24 - camera.y) * innerHeight) / screenCanvas.height,
        };
        for (const type of ['pointermove', 'pointerdown', 'pointerup'])
          screenCanvas.dispatchEvent(new PointerEvent(type, args));
      };
      act('new');
      nextFrame();
      until = 0;
      nextFrame();
    }, route.toString());
    await snap(r, 'intake');
    await exportCanvas(r, 'native', () => screenCanvas.toDataURL());
    await exportCanvas(r, 'sprites', () => {
      const a = canvas(480, 384),
        c = ctx(a);
      rect(c, 0, 0, 480, 384, '#233550');
      ['hero', 'hero', 'hero', 'hero', 'crawler', 'wisp', 'warden', 'stalker', 'regulator'].forEach(
        (type, j) => {
          for (let i = 0; i < 10; i++) {
            const mode =
              i === 9 ? 'hit' : i >= 6 ? (type === 'hero' ? 'cast' : i === 8 ? 'attack' : 'wind') : 'move';
            const frame = i < 6 ? i : i - 6;
            c.drawImage(sprite(type, j % 4, frame, mode), i * 48, j * 41 - 3);
          }
        },
      );
      return a.toDataURL();
    });
    for (const [name, level, time] of [
      ['archive', 1, 280],
      ['furnace', 2, 460],
      ['inversion', 3, 610],
      ['heart', 4, 320],
      ['ending', 5, 0],
    ]) {
      const result = await r.evaluate(
        ([level, time]) => {
          for (let i = 0; i < 4000 && mode === 'play' && (game.level < level || game.time < time); i++) {
            const { input, target, spell: slot } = agentRoute(game);
            if (game.level >= 3 && game.slots[3][2] === 0) {
              key('Digit4');
              key('KeyE');
              act('t21');
              act('equip');
            }
            if (game.slot !== slot) key('Digit' + (slot + 1));
            for (const [code, down] of [
              ['KeyA', input.x < 0],
              ['KeyD', input.x > 0],
              ['KeyW', input.y < 0],
              ['KeyS', input.y > 0],
              ['Space', !!input.dash],
            ])
              key(code, down);
            if (target && !game.p.cd) clickAt(target);
            nextFrame();
          }
          until = 0;
          nextFrame();
          return [mode, game.level, game.time, game.p.hp, game.p.x, game.p.y, game.objectives()];
        },
        [level, time],
      );
      console.log(name, result);
      await snap(r, name);
      if (level < 5) assert.equal(result[1], level);
      else assert.equal(result[0], 'won');
    }
    assert(await r.evaluate(() => JSON.parse(localStorage.getItem(keyName)).saved.won));
    await r.evaluate(() => {
      act('sandbox');
      nextFrame();
      until = 0;
      act('log');
    });
    for (const [name, id] of [
      ['water', 1],
      ['ice', 2],
      ['melt', 4],
      ['charge', 3],
    ]) {
      await r.evaluate((id) => {
        key('Digit' + id);
        clickAt({ x: 7.5, y: 9.5 });
        for (let i = 0; i < 23; i++) nextFrame();
      }, id);
      await snap(r, name);
      const values = await r.evaluate(() => [
        game.pool.water,
        game.pool.ice,
        game.pool.steam,
        game.pool.charge,
      ]);
      console.log(name, values);
      assert(id === 4 ? values[0] > 0 && values[1] === 0 : values[id === 3 ? 3 : id - 1] > 0);
    }
    await r.evaluate(() => {
      act('pause');
      act('reset');
      nextFrame();
      until = 0;
      key('Digit3');
      clickAt({ x: 10.5, y: 6.5 });
      for (let i = 0; i < 90; i++) nextFrame();
    });
    assert(await r.evaluate(() => game.receivers[0].power));
    await snap(r, 'sandbox');
  } finally {
    await b.close();
  }
}
async function mobile() {
  const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/chromium' });
  try {
    console.log('Chromium', b.version(), 'offline document content');
    const p = await b.newPage({
      hasTouch: true,
      isMobile: true,
      deviceScaleFactor: 2,
      offline: true,
      viewport: { width: 800, height: 360 },
    });
    watch(p);
    await p.setContent(fs.readFileSync(file, 'utf8'));
    assert.match(await p.innerText('#warning'), /session only/);
    await p.tap('[data-act=help]');
    for (let i = 0; i < 5; i++) {
      await p.tap('[data-act=page' + i + ']');
      const overflow = await p.evaluate(() => $('.entries').scrollHeight - $('.entries').clientHeight);
      console.log('page', i, 'overflow', overflow);
      assert.equal(overflow, 0);
      if (i === 2) await snap(p, 'guide-touch');
    }
    await p.tap('[data-act=back]');
    await p.tap('[data-act=sandbox]');
    await p.waitForTimeout(350);
    await p.tap('[data-act=builder]');
    await snap(p, 'builder');
    assert(await p.evaluate(() => $('.panel').scrollHeight <= $('.panel').clientHeight + 1));
    await p.tap('[data-act=t04]');
    await p.tap('[data-act=t13]');
    await p.tap('[data-act=t23]');
    await p.tap('[data-act=equip]');
    assert.equal(await p.evaluate(() => game.slots[0].join()), '4,3,3');
    await p.tap('[data-act=slot1]');
    const session = await p.context().newCDPSession(p);
    const center = async (selector, id) => {
      const r = await p.locator(selector).boundingBox();
      return { x: r.x + r.width / 2, y: r.y + r.height / 2, id };
    };
    const m = await center('#move', 1),
      a = await center('#aim', 2),
      d = await center('#dash', 3);
    const send = (type, ...touchPoints) => session.send('Input.dispatchTouchEvent', { type, touchPoints });
    await send('touchStart', m, a);
    m.x += 27;
    a.x += 30;
    await send('touchMove', m, a);
    await p.waitForTimeout(200);
    assert(await p.evaluate(() => moveX > 0.5 && aim && game.p.x > 4.5));
    await send('touchEnd', a);
    await p.waitForTimeout(80);
    assert(await p.evaluate(() => game.p.mana < 100));
    await send('touchStart', m, a, d);
    await p.waitForTimeout(60);
    await send('touchEnd', d);
    await p.waitForTimeout(100);
    console.log('dash', await p.evaluate(() => [game.p.dodge, moveX, pointers.size]));
    assert(await p.evaluate(() => game.p.dodge > 0));
    await send('touchCancel');
    assert(await p.evaluate(() => moveX === 0 && !aim && pointers.size === 0));
    await p.waitForTimeout(2500);
    await snap(p, 'touch');
    await p.setViewportSize({ width: 390, height: 844 });
    await p.waitForTimeout(200);
    assert(await p.locator('#rotate').isVisible());
    assert.equal(await p.evaluate(() => mode), 'pause');
    await snap(p, 'portrait');
    await p.setViewportSize({ width: 915, height: 412 });
    await p.tap('[data-act=play]');
    await p.waitForTimeout(250);
    await snap(p, 'wide');
    assert(
      await p.evaluate(() =>
        [...document.querySelectorAll('button')].every((a) => a.offsetWidth >= 44 && a.offsetHeight >= 44),
      ),
    );
  } finally {
    await b.close();
  }
}
(async () => {
  fs.mkdirSync('evidence', { recursive: true });
  if (!process.argv.includes('--mobile')) await desktop();
  if (!process.argv.includes('--desktop')) await mobile();
  assert.deepEqual(errors, []);
  assert.deepEqual(requests, []);
  console.log('Browser checks passed. No external requests.');
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});

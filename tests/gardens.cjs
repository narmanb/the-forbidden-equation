const { firefox } = require('playwright');
const assert = require('node:assert/strict');
const { pathToFileURL } = require('node:url');
(async () => {
  const b = await firefox.launch();
  try {
    const p = await b.newPage({ viewport: { width: 1280, height: 720 }, offline: true });
    const errors = [];
    p.on('pageerror', (e) => {
      errors.push(e);
      console.error(e);
    });
    p.setDefaultTimeout(6000);
    await p.goto(pathToFileURL('dist/the-forbidden-equation.html').href);
    const click = (id) => p.click('[data-act="' + id + '"]');
    await click('new');
    const save = await p.evaluate(() => localStorage.getItem(keyName));
    await click('pause');
    await click('home');
    await click('gardens');
    await p.waitForFunction(() => game.time > 174);
    await p.screenshot({ path: 'evidence/gardens.png' });
    await p.mouse.click(738, 219);
    await p.waitForFunction(() => game.sluice.water > 0.18 && !game.p.cd);
    await p.keyboard.press('3');
    await p.mouse.click(528, 219);
    await p.waitForFunction(() => game.receivers[0].power);
    await p.waitForFunction(() => game.time % 360 < 10 && game.time >= 360);
    await p.screenshot({ path: 'evidence/lightning.png' });
    await click('pause');
    await click('reset');
    assert(await p.evaluate(() => !game.receivers[0].power && game.garden));
    assert.equal(await p.evaluate(() => localStorage.getItem(keyName)), save);
    await click('pause');
    await click('home');
    await click('continue');
    assert(await p.evaluate(() => game.level === 0));
    await p.keyboard.press('4');
    await p.mouse.click(456, 149);
    await p.waitForFunction(() => !game.grid.at(7, 6).solid);
    assert.deepEqual(errors, []);
    console.log('Garden relay, retry, campaign save and Intake steam breach passed');
  } finally {
    await b.close();
  }
})();

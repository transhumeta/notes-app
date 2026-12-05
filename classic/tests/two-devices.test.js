// Two "devices" (separate browsers with their own storage) on one repository, in real time:
// sync on one, and the other should update by itself within ~10 seconds.
const { chromium } = require('@playwright/test');
const path = require('path');
const { startServer, FakeGitHub, waitFor, ok, count } = require('./lib');

const APP = process.argv[2];
const SHOTS = process.argv[3];
const BASE = 'http://localhost:8771/notes-app/';

(async () => {
  const server = await startServer(APP, 8771);
  const gh = new FakeGitHub();
  const browser = await chromium.launch();
  const problems = [];
  const device = async (name, viewport) => {
    const ctx = await browser.newContext({ serviceWorkers: 'block', viewport });
    await ctx.route('https://api.github.com/**', (r) => gh.handle(r));
    const page = await ctx.newPage();
    page.on('pageerror', (e) => problems.push(`${name}: ${e.message}`));
    await page.goto(BASE);
    await page.waitForSelector('#main:not([hidden])');
    await page.click('#sync-btn');
    await page.fill('#setup-token', 'good-token');
    await page.click('#setup-submit');
    await waitFor(async () => (await page.textContent('#sync-label')) === 'Synced', `${name} connected`);
    return page;
  };
  const titles = (p) => p.$$eval('.note-title', (els) => els.map((e) => e.textContent));

  try {
    const laptop = await device('laptop', { width: 1100, height: 760 });
    const phone = await device('phone', { width: 390, height: 800 });

    await laptop.click('#new-btn');
    await laptop.waitForFunction(() => document.activeElement.id === 'editor');
    await laptop.fill('#editor', 'Shopping\nmilk, bread');
    await laptop.waitForTimeout(500);
    const start = Date.now();
    await laptop.click('#sync-btn');
    await waitFor(async () => (await titles(phone)).includes('Shopping'), 'note appears on the phone', 30000);
    const secs = (Date.now() - start) / 1000;
    ok(secs <= 12, `syncing on the laptop shows the note on the phone by itself (${secs.toFixed(1)}s later)`);

    await phone.click('.note-item:has-text("Shopping")');
    await phone.fill('#editor', 'Shopping\nmilk, bread, eggs');
    await phone.waitForTimeout(500);
    const start2 = Date.now();
    await phone.click('#back-btn'); // leaving the note sends it; no sync button

    await waitFor(async () => (await laptop.$$eval('.note-snippet', (els) => els.map((e) => e.textContent))).includes('milk, bread, eggs'), 'edit appears on the laptop', 30000);
    const secs2 = (Date.now() - start2) / 1000;
    ok(secs2 <= 14, `an edit on the phone, followed by tapping back to the list, shows on the laptop by itself (${secs2.toFixed(1)}s later)`);
    ok((await laptop.inputValue('#editor')) === 'Shopping\nmilk, bread, eggs', 'the note open on the laptop updates in place');
    await laptop.screenshot({ path: path.join(SHOTS, '11-laptop-updated.png') });

    ok(problems.length === 0, 'no JavaScript errors' + (problems.length ? ':\n    ' + problems.join('\n    ') : ''));
    console.log(`\nAll ${count()} checks passed.`);
  } catch (err) {
    console.error('\n' + err.message);
    if (problems.length) console.error('Page errors:\n  ' + problems.join('\n  '));
    process.exitCode = 1;
  } finally {
    await browser.close();
    server.close();
  }
})();

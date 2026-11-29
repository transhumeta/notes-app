// Saves the app's main screens as standalone HTML files (styles inlined, scripts removed)
// so they can be checked with an accessibility auditor. Usage: node tools/a11y-snapshots.js <outDir>
const { chromium } = require('@playwright/test');
const fs = require('fs');
const path = require('path');
const { startServer, FakeGitHub, waitFor } = require('../tests/lib');

const APP = path.resolve(__dirname, '..');
const OUT = process.argv[2] || path.join(APP, 'a11y-snapshots');
const BASE = 'http://localhost:8781/notes-app/';
const CSS = fs.readFileSync(path.join(APP, 'styles.css'), 'utf8');

async function snap(page, name) {
  const html = (await page.content())
    .replace(/<script\b[\s\S]*?<\/script>/gi, '')
    .replace(/<meta http-equiv="Content-Security-Policy"[^>]*>/i, '')
    .replace(/<link rel="stylesheet" href="styles.css">/, `<style>${CSS}</style>`)
    .replace(/(src|href)="(icons\/[^"]+)"/g, (m, attr, p) => `${attr}="${BASE}${p}"`);
  fs.writeFileSync(path.join(OUT, name + '.html'), html);
  console.log('saved', name);
}

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const server = await startServer(APP, 8781);
  const gh = new FakeGitHub();
  gh.set('notes/20261101-090000-aaaa.md', '# Trip plan\nPacking for the weekend #travel\n\n- [ ] passport\n- [x] charger\n\nSee [the map](https://example.com/map).', 'Add note: Trip plan');
  gh.set('notes/20261101-090000-aaaa.md', '# Trip plan\nPacking for the weekend #travel #todo\n\n- [ ] passport\n- [x] charger\n\nSee [the map](https://example.com/map).', 'Update note: Trip plan');
  gh.set('notes/20261101-090100-bbbb.md', 'Shopping\nmilk, bread #todo', 'Add note: Shopping');
  gh.set('notes/20261101-090200-cccc.md', 'Old idea\nno longer needed', 'Add note: Old idea');
  gh.del('notes/20261101-090200-cccc.md', 'Delete note: Old idea');
  const browser = await chromium.launch();

  for (const scheme of ['light', 'dark']) {
    const ctx = await browser.newContext({ serviceWorkers: 'block', viewport: { width: 1200, height: 800 }, colorScheme: scheme });
    await ctx.route('https://api.github.com/**', (r) => gh.handle(r));
    const page = await ctx.newPage();
    await page.goto(BASE);
    await page.waitForSelector('#main:not([hidden])');
    if (scheme === 'light') {
      await page.click('#sync-btn');
      await snap(page, 'connect');
      await page.fill('#setup-token', 'good-token');
      await page.click('#setup-submit');
    } else {
      await page.evaluate(() => self.NotesDB.kvSet('config', { owner: 'tester', repo: 'notes', branch: 'main', token: 'good-token', tokenAddedAt: Date.now(), tokenExpires: Date.now() + 5 * 864e5 }));
      await page.reload();
    }
    await waitFor(async () => (await page.$$('.note-item')).length >= 2, 'notes loaded', 15000);
    await page.click('.note-item:has-text("Trip plan")');
    await snap(page, `editor-${scheme}`);
    await page.click('#preview-btn');
    await snap(page, `preview-${scheme}`);
    await page.click('#history-btn');
    await page.waitForSelector('#history-list button');
    await page.click('#history-list button >> nth=1');
    await page.waitForSelector('#history-content p');
    await snap(page, `history-${scheme}`);
    await page.click('#history-close');
    await page.click('#settings-btn');
    await page.click('#deleted-btn');
    await page.waitForSelector('#deleted-list li');
    await snap(page, `settings-${scheme}`);
    await ctx.close();
  }

  const phone = await browser.newContext({ serviceWorkers: 'block', viewport: { width: 390, height: 800 } });
  await phone.route('https://api.github.com/**', (r) => gh.handle(r));
  const p = await phone.newPage();
  await p.goto(BASE);
  await p.waitForSelector('#main:not([hidden])');
  await p.evaluate(() => self.NotesDB.kvSet('config', { owner: 'tester', repo: 'notes', branch: 'main', token: 'good-token', tokenAddedAt: Date.now(), tokenExpires: Date.now() + 365 * 864e5 }));
  await p.reload();
  await waitFor(async () => (await p.$$('.note-item')).length >= 2, 'notes loaded', 15000);
  await snap(p, 'phone-list');
  await browser.close();
  server.close();
})();

// Recreates the phone problem: Notes open in two tabs, one of them goes into the background
// and gets paused by Chrome. Checks fixes 3-6 from FIXES.md.
const { chromium } = require('@playwright/test');
const path = require('path');
const { startServer, FakeGitHub, waitFor, ok, count } = require('./lib');

const APP = process.argv[2];
const SHOTS = process.argv[3];
const BASE = 'http://localhost:8769/notes-app/';
const LOCK = 'notes-app-sync';

(async () => {
  const server = await startServer(APP, 8769);
  const gh = new FakeGitHub();
  const browser = await chromium.launch();
  const context = await browser.newContext({ serviceWorkers: 'block', viewport: { width: 1100, height: 760 } });
  await context.addInitScript(() => { self.NOTES_SYNC_EVERY = 3000; });
  await context.route('https://api.github.com/**', (r) => gh.handle(r));
  const problems = [];
  const watch = (page, name) => {
    page.on('pageerror', (e) => problems.push(`${name}: ${e.message}`));
    page.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) problems.push(`${name}: ${m.text()}`); });
  };

  const A = await context.newPage();
  watch(A, 'A');
  const label = (p) => p.textContent('#sync-label');
  const synced = (p) => waitFor(async () => (await label(p)) === 'Synced', 'status "Synced"', 20000);
  const locks = (p) => p.evaluate(() => navigator.locks.query().then((q) => ({ held: q.held.length, waiting: q.pending.length })));
  const fileWith = (text) => gh.notes().find(([, c]) => c === text);
  const setVisible = (p, visible) => p.evaluate((v) => {
    Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => (v ? 'visible' : 'hidden') });
    Object.defineProperty(document, 'hidden', { configurable: true, get: () => !v });
    document.dispatchEvent(new Event('visibilitychange'));
  }, visible);
  const writeNote = async (p, text) => {
    await p.click('#new-btn');
    await p.waitForFunction(() => document.activeElement.id === 'editor');
    await p.fill('#editor', text);
    await p.waitForTimeout(500); // saved on the device
  };

  try {
    // Connect in tab A, then open a second tab B.
    await A.goto(BASE);
    await A.waitForSelector('#main:not([hidden])');
    await A.click('#sync-btn');
    await A.fill('#setup-token', 'good-token');
    await A.click('#setup-submit');
    await A.waitForSelector('#main:not([hidden])');
    await synced(A);
    const B = await context.newPage();
    watch(B, 'B');
    await B.goto(BASE);
    await B.waitForSelector('#main:not([hidden])');
    await synced(B);
    const cdpB = await context.newCDPSession(B);

    await setVisible(A, false); // keep tab A idle so every request below comes from tab B
    console.log('Fix 3 + 5: a tab going into the background mid-sync');
    gh.delay = 2500; // slow GitHub, so the sync is still running when the tab is hidden
    await writeNote(B, 'Written in tab B\njust before switching away');
    await B.click('#sync-btn');
    await waitFor(async () => (await locks(B)).held === 1, 'sync running in B', 5000);
    await setVisible(B, false);
    await waitFor(async () => (await locks(B)).held === 0, 'lock released', 2000);
    ok(true, 'hiding the tab cancels its sync and releases the lock straight away');
    ok(!['Sync error', 'Token rejected'].includes(await label(B)), 'a cancelled sync is not shown as an error');
    gh.delay = 0;

    const before = gh.requests.length;
    await B.evaluate(() => window.dispatchEvent(new Event('online')));
    await B.evaluate(() => document.getElementById('editor').dispatchEvent(new Event('input')));
    await B.waitForTimeout(4500);
    ok(gh.requests.length === before, 'a hidden tab never starts a sync (not on "online", not after typing)');
    const pending = await B.evaluate(() => self.NotesDB.getAll().then((n) => n.filter((x) => x.dirty && x.content.includes('Written in tab B')).length));
    ok(pending === 1, 'the cancelled note stays marked "not synced yet" on the device');

    await setVisible(B, true);
    await waitFor(() => fileWith('Written in tab B\njust before switching away'), 'note uploaded after returning', 15000);
    await synced(B);
    ok(true, 'coming back to the tab syncs the waiting note');
    const copies = gh.notes().filter(([, c]) => c.includes('Written in tab B'));
    ok(copies.length === 1, 'no duplicate or conflict copy, even though the cancelled upload had reached GitHub');
    await setVisible(A, true);

    console.log('Fix 4: a paused tab holding the sync lock');
    await B.evaluate((name) => { navigator.locks.request(name, () => new Promise(() => {})).catch(() => {}); }, LOCK);
    await waitFor(async () => (await locks(A)).held === 1, 'lock held by B', 3000);
    await cdpB.send('Page.setWebLifecycleState', { state: 'frozen' });
    await writeNote(A, 'Written in tab A\nwhile tab B is paused');
    const start = Date.now();
    await A.click('#sync-btn');
    await waitFor(() => fileWith('Written in tab A\nwhile tab B is paused'), 'A syncs despite the stuck lock', 25000);
    const secs = (Date.now() - start) / 1000;
    ok(secs >= 9 && secs < 20, `tab A takes the lock over and syncs (after ${secs.toFixed(1)}s)`);
    await synced(A);
    ok(true, 'tab A shows "Synced"');
    await cdpB.send('Page.setWebLifecycleState', { state: 'active' });

    console.log('Fix 6: a paused tab holding the device storage');
    // Tab B keeps a write open on the notes storage, then gets paused.
    await B.evaluate(() => new Promise((resolve) => {
      const req = indexedDB.open('notes-app', 1);
      req.onsuccess = () => {
        const store = req.result.transaction('notes', 'readwrite').objectStore('notes');
        const spin = () => { if (!window.__release) store.get('__none__').onsuccess = spin; };
        spin();
        resolve();
      };
    }));
    await cdpB.send('Page.setWebLifecycleState', { state: 'frozen' });
    await A.reload();
    await A.waitForSelector('#main:not([hidden])');
    ok(true, 'tab A still opens (doesn\'t stay blank)');
    await waitFor(async () => (await label(A)) === 'Waiting…', '"Waiting…" status', 8000);
    ok(true, 'tab A shows "Waiting…" instead of looking frozen');
    ok((await A.textContent('#toast-msg')).includes('close the other Notes tabs'), 'and explains what to do');
    await A.screenshot({ path: path.join(SHOTS, '10-waiting.png') });

    await cdpB.send('Page.setWebLifecycleState', { state: 'active' });
    await B.evaluate(() => { window.__release = true; });
    await waitFor(async () => (await label(A)) !== 'Waiting…', 'storage free again', 8000);
    await waitFor(async () => (await A.$$eval('.note-title', (els) => els.map((e) => e.textContent))).includes('Written in tab A'), 'notes shown', 5000);
    ok(true, 'when the other tab lets go, tab A carries on and shows the notes');
    await waitFor(async () => (await A.isHidden('#toast')), 'toast cleared', 3000);
    ok(true, 'the "waiting" message goes away by itself');

    ok(problems.length === 0, 'no JavaScript errors' + (problems.length ? ':\n    ' + problems.join('\n    ') : ''));
    console.log(`\nAll ${count()} checks passed.`);
  } catch (err) {
    console.error('\n' + err.message);
    if (problems.length) console.error('Page errors:\n  ' + problems.join('\n  '));
    console.error('Recent API requests:\n  ' + gh.requests.slice(-8).join('\n  '));
    await A.screenshot({ path: path.join(SHOTS, 'failure-paused.png') }).catch(() => {});
    process.exitCode = 1;
  } finally {
    await browser.close();
    server.close();
  }
})();

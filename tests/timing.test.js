// Checks the sync timing: your edits are sent every 5 minutes (or with the sync button),
// and changes from other devices are picked up within 10 seconds while the app is open.
// Uses Playwright's fake clock so the minutes pass instantly.
const { chromium } = require('@playwright/test');
const { startServer, FakeGitHub, waitFor, ok, count } = require('./lib');

const APP = process.argv[2];
const BASE = 'http://localhost:8770/notes-app/';

(async () => {
  const server = await startServer(APP, 8770);
  const gh = new FakeGitHub();
  const browser = await chromium.launch();
  const context = await browser.newContext({ serviceWorkers: 'block', viewport: { width: 1100, height: 760 } });
  await context.clock.install(); // runs normally, but can be fast-forwarded
  await context.route('https://api.github.com/**', (r) => gh.handle(r));
  const page = await context.newPage();
  const problems = [];
  page.on('pageerror', (e) => problems.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) problems.push(m.text()); });

  const label = () => page.textContent('#sync-label');
  const titles = () => page.$$eval('.note-title', (els) => els.map((e) => e.textContent));
  const fileWith = (text) => gh.notes().find(([, c]) => c === text);
  const uploads = () => gh.requests.filter((r) => /^(PUT|DELETE) /.test(r)).length;
  const noUploads = async (ms, what) => {
    const before = uploads();
    await page.waitForTimeout(ms);
    ok(uploads() === before, what);
  };
  const setVisible = (v) => page.evaluate((visible) => {
    Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => (visible ? 'visible' : 'hidden') });
    Object.defineProperty(document, 'hidden', { configurable: true, get: () => !visible });
    document.dispatchEvent(new Event('visibilitychange'));
  }, v);
  const writeNote = async (text) => {
    await page.click('#new-btn');
    await page.waitForFunction(() => document.activeElement.id === 'editor');
    await page.fill('#editor', text);
  };

  try {
    await page.goto(BASE);
    await page.waitForSelector('#main:not([hidden])');
    await page.click('#sync-btn');
    await page.fill('#setup-token', 'good-token');
    await page.click('#setup-submit');
    await waitFor(async () => (await label()) === 'Synced', 'connected and synced');

    console.log('Your edits: every 5 minutes, or with the button');
    await writeNote('Five minute test\nwritten now');
    await waitFor(async () => (await label()) === '1 unsynced', '"1 unsynced"');
    await noUploads(6000, 'typing sends nothing');
    await page.evaluate(() => window.dispatchEvent(new Event('online')));
    await noUploads(1500, 'coming back online sends nothing');
    await page.clock.fastForward('04:45');
    await noUploads(1500, 'still nothing sent just before 5 minutes (the 10-second checks only download)');
    await page.clock.fastForward('00:20');
    await waitFor(() => fileWith('Five minute test\nwritten now'), 'uploaded at 5 minutes', 5000);
    ok(true, 'the note is sent once 5 minutes have passed');

    await writeNote('Button test\nsend this now');
    await page.click('#sync-btn');
    await waitFor(() => fileWith('Button test\nsend this now'), 'uploaded by the button', 3000);
    ok(true, 'pressing the sync button sends straight away');

    console.log('Changes from another device: within 10 seconds');
    const checksBefore = gh.requests.filter((r) => r.includes('/git/ref/heads/main')).length;
    await page.clock.fastForward('00:11');
    await page.waitForTimeout(500);
    const treeReads = gh.requests.length;
    await page.clock.fastForward('00:11');
    await page.waitForTimeout(500);
    const newReqs = gh.requests.slice(treeReads);
    ok(newReqs.length === 1 && newReqs[0].includes('/git/ref/heads/main'), 'when nothing changed, a check is one small request');
    ok(gh.requests.filter((r) => r.includes('/git/ref/heads/main')).length > checksBefore, 'checks keep running every 10 seconds');

    gh.set('notes/20260101-090000-aaaa.md', 'From the other device\nsynced over there');
    await page.clock.fastForward('00:11');
    await waitFor(async () => (await titles()).includes('From the other device'), 'pulled within 10s', 5000);
    ok(true, 'a note synced on another device appears here within 10 seconds');

    await page.click('.note-item:has-text("Five minute test")');
    await page.fill('#editor', 'Five minute test\nedited here, not sent yet');
    await page.waitForTimeout(500);
    const [p1] = fileWith('Five minute test\nwritten now');
    gh.set('notes/20260101-090000-aaaa.md', 'From the other device\nedited over there');
    await page.clock.fastForward('00:11');
    await waitFor(async () => (await page.$$eval('.note-snippet', (els) => els.map((e) => e.textContent))).includes('edited over there'), 'edit pulled', 5000);
    ok(true, 'edits made on another device appear too');
    ok(gh.files.get(p1) === 'Five minute test\nwritten now', 'a check never sends this device\'s unsent edits');
    ok((await page.inputValue('#editor')) === 'Five minute test\nedited here, not sent yet', '…and never overwrites them on this device');

    gh.del('notes/20260101-090000-aaaa.md');
    await page.clock.fastForward('00:11');
    await waitFor(async () => !(await titles()).includes('From the other device'), 'delete pulled', 5000);
    ok(true, 'a note deleted on another device disappears within 10 seconds');

    console.log('Leaving a note sends it');
    // Still in "Five minute test", with an edit that hasn't been sent.
    await page.click('.note-item:has-text("Button test")');
    await waitFor(() => fileWith('Five minute test\nedited here, not sent yet'), 'sent on switching notes', 4000);
    ok(true, 'opening another note sends the one you just edited straight away');
    await page.fill('#editor', 'Button test\nchanged, then back to the list');
    await page.waitForTimeout(500);
    await page.setViewportSize({ width: 390, height: 800 }); // phone layout, with a back button
    await page.click('#back-btn');
    await waitFor(() => fileWith('Button test\nchanged, then back to the list'), 'sent on going back', 4000);
    ok(true, 'going back to the list sends it too');
    await page.setViewportSize({ width: 1100, height: 760 });
    await page.click('#new-btn');
    await page.fill('#editor', 'Brand new\nleft by creating another');
    await page.waitForTimeout(500);
    await page.click('#new-btn');
    await waitFor(() => fileWith('Brand new\nleft by creating another'), 'sent on new note', 4000);
    ok(true, 'starting a new note sends the previous one');
    const before = uploads();
    await page.click('.note-item:has-text("Five minute test")');
    await page.click('.note-item:has-text("Button test")');
    await page.waitForTimeout(1500);
    ok(uploads() === before, 'opening and leaving a note without changing it sends nothing');

    console.log('Leaving and coming back');
    await setVisible(false);
    const hiddenStart = gh.requests.length;
    gh.set('notes/20260101-090000-bbbb.md', 'While you were away\ntwo');
    await page.clock.fastForward('02:00');
    await page.waitForTimeout(1000);
    ok(gh.requests.length === hiddenStart, 'no requests at all while the app is in the background');
    await setVisible(true);
    await waitFor(async () => (await titles()).includes('While you were away'), 'checked on return', 3000);
    ok(true, 'coming back checks for changes straight away');

    ok(problems.length === 0, 'no JavaScript errors' + (problems.length ? ':\n    ' + problems.join('\n    ') : ''));
    console.log(`\nAll ${count()} checks passed.`);
  } catch (err) {
    console.error('\n' + err.message);
    if (problems.length) console.error('Page errors:\n  ' + problems.join('\n  '));
    console.error('Recent API requests:\n  ' + gh.requests.slice(-8).join('\n  '));
    process.exitCode = 1;
  } finally {
    await browser.close();
    server.close();
  }
})();

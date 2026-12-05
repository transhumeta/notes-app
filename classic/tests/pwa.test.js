// Tests the PWA side: installability, offline start, the update prompt, and sync with the service worker active.
const { chromium } = require('@playwright/test');
const fs = require('fs');
const path = require('path');
const { startServer, FakeGitHub, waitFor, ok, count, appShell } = require('./lib');

const ROOT = process.argv[2]; // a COPY of the app (this test edits sw.js)
const SHELL = appShell(ROOT);
const BASE = 'http://localhost:8767/notes-app/';

(async () => {
  const server = await startServer(ROOT, 8767);
  const gh = new FakeGitHub();
  const browser = await chromium.launch();
  const context = await browser.newContext({ viewport: { width: 1100, height: 760 } });
  await context.addInitScript(() => { self.NOTES_SYNC_EVERY = 3000; });
  await context.route('https://api.github.com/**', (r) => gh.handle(r));
  const page = await context.newPage();
  const problems = [];
  page.on('pageerror', (e) => problems.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource|ERR_INTERNET_DISCONNECTED/.test(m.text())) problems.push(m.text()); });

  try {
    console.log('Install');
    await page.goto(BASE);
    await page.evaluate(() => { window.__firstLoad = true; });
    await page.waitForFunction(() => navigator.serviceWorker.controller !== null, null, { timeout: 10000 });
    ok(await page.evaluate(() => window.__firstLoad === true), 'service worker takes control on first visit without reloading the page');
    const scope = await page.evaluate(() => navigator.serviceWorker.getRegistration().then((r) => r.scope));
    ok(scope === BASE, 'service worker scope is the /notes-app/ subfolder');

    const cdp = await context.newCDPSession(page);
    const manifest = await cdp.send('Page.getAppManifest');
    ok(manifest.errors.length === 0, 'manifest has no errors' + (manifest.errors.length ? ': ' + JSON.stringify(manifest.errors) : ''));
    const installErrors = await cdp.send('Page.getInstallabilityErrors');
    ok(installErrors.installabilityErrors.length === 0, 'Chrome reports the app as installable' + (installErrors.installabilityErrors.length ? ': ' + JSON.stringify(installErrors.installabilityErrors) : ''));
    const parsed = JSON.parse(manifest.data);
    ok(parsed.share_target && parsed.share_target.action === './', 'manifest registers the Android share target');

    const cached = await page.evaluate(async () => {
      const keys = await caches.keys();
      const cache = await caches.open(keys[0]);
      return { keys, count: (await cache.keys()).length };
    });
    ok(cached.keys.length === 1 && cached.keys[0] === 'classic-shell-' + SHELL.version && cached.count === SHELL.files, `all ${SHELL.files} app files are cached for offline use`);

    console.log('Sync with the service worker active');
    await page.waitForSelector('#main:not([hidden])');
    await page.click('#sync-btn');
    await page.fill('#setup-token', 'good-token');
    await page.click('#setup-submit');
    await page.waitForSelector('#main:not([hidden])');
    await page.click('#new-btn');
    await page.fill('#editor', 'Installed app note\nhello');
    await waitFor(() => gh.notes().some(([, c]) => c === 'Installed app note\nhello'), 'note uploaded');
    ok(true, 'GitHub API calls pass through the service worker untouched');

    console.log('Offline start');
    gh.offline = true;
    await context.setOffline(true);
    await page.reload();
    await page.waitForSelector('#main:not([hidden])');
    ok((await page.$$eval('.note-title', (els) => els.map((e) => e.textContent))).includes('Installed app note'), 'app opens with no connection and shows saved notes');
    await waitFor(async () => (await page.textContent('#sync-label')).startsWith('Offline'), 'offline label');
    ok(true, 'status shows Offline');
    const hasBgSync = await page.evaluate(() => navigator.serviceWorker.getRegistration().then((r) => 'sync' in r));
    ok(hasBgSync, 'Background Sync is available to send changes after the app is closed');
    gh.offline = false;
    await context.setOffline(false);

    console.log('Updates');
    const swFile = path.join(ROOT, 'sw.js');
    fs.writeFileSync(swFile, fs.readFileSync(swFile, 'utf8').replace(`const VERSION = '${SHELL.version}'`, "const VERSION = 'next-test'"));
    fs.writeFileSync(path.join(ROOT, 'js', 'app.js'), fs.readFileSync(path.join(ROOT, 'js', 'app.js'), 'utf8') + '\nwindow.__appVersion = 2;\n');
    await page.evaluate(() => navigator.serviceWorker.getRegistration().then((r) => r.update()));
    await page.waitForSelector('#update-banner:not([hidden])', { timeout: 10000 });
    ok(true, 'publishing a new version shows "A new version is ready" (despite the 10-minute HTTP cache)');
    ok(await page.evaluate(() => window.__appVersion === undefined), 'the old version keeps running until you choose to reload');
    await Promise.all([page.waitForNavigation(), page.click('#update-btn')]);
    await page.waitForSelector('#main:not([hidden])');
    ok(await page.evaluate(() => window.__appVersion === 2), 'pressing Reload switches to the new version');
    const keys = await page.evaluate(() => caches.keys());
    ok(keys.length === 1 && keys[0] === 'classic-shell-next-test', 'the old cached version is cleaned up');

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

// Checks the deployed site on GitHub Pages (no token needed, no API calls are made).
const { chromium } = require('@playwright/test');
const { ok, count, appShell } = require('./lib');

const URL = 'https://transhumeta.github.io/notes-app/classic/';

(async () => {
  const browser = await chromium.launch();
  const context = await browser.newContext({ viewport: { width: 1100, height: 760 } });
  const page = await context.newPage();
  const problems = [];
  page.on('pageerror', (e) => problems.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error' && !/ERR_INTERNET_DISCONNECTED/.test(m.text())) problems.push(m.text()); });
  const apiCalls = [];
  page.on('request', (r) => { if (r.url().startsWith('https://api.github.com')) apiCalls.push(r.url()); });

  try {
    const res = await page.goto(URL);
    ok(res.status() === 200, 'site loads over HTTPS (status 200)');
    await page.waitForSelector('#main:not([hidden])');
    ok(true, 'app opens straight to the notes (no sign-in)');

    await page.waitForFunction(() => navigator.serviceWorker.controller !== null, null, { timeout: 15000 });
    ok(true, 'service worker installed and in control');

    const cdp = await context.newCDPSession(page);
    const manifest = await cdp.send('Page.getAppManifest');
    ok(manifest.url === URL + 'manifest.webmanifest' && manifest.errors.length === 0, 'manifest served with no errors');
    const inst = await cdp.send('Page.getInstallabilityErrors');
    ok(inst.installabilityErrors.length === 0, 'Chrome reports the live site as installable' + (inst.installabilityErrors.length ? ': ' + JSON.stringify(inst.installabilityErrors) : ''));

    const files = await page.evaluate(async () => {
      const keys = await caches.keys();
      return (await (await caches.open(keys[0])).keys()).length;
    });
    const SHELL = appShell(require('path').resolve(__dirname, '..'));
    ok(files === SHELL.files, `all ${SHELL.files} app files cached on the device`);

    await context.setOffline(true);
    await page.reload();
    await page.waitForSelector('#main:not([hidden])');
    ok(true, 'site opens with no internet connection');
    await context.setOffline(false);

    ok(apiCalls.length === 0, 'no GitHub API calls before a token is entered');
    ok(problems.length === 0, 'no JavaScript errors' + (problems.length ? ': ' + problems.join(' | ') : ''));
    console.log(`\nAll ${count()} live checks passed.`);
  } catch (err) {
    console.error('\n' + err.message);
    process.exitCode = 1;
  } finally {
    await browser.close();
  }
})();

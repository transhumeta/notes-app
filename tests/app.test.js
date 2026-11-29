// End-to-end test of the notes app against a fake GitHub API.
const { chromium } = require('@playwright/test');
const path = require('path');
const { execFileSync } = require('child_process');
const { startServer, FakeGitHub, waitFor, ok, count } = require('./lib');

const jsQRmod = require('jsqr');
const jsQR = jsQRmod.default || jsQRmod;
const { PNG } = require('pngjs');
const decodeQr = (buf) => {
  const png = PNG.sync.read(buf);
  const code = jsQR(new Uint8ClampedArray(png.data), png.width, png.height);
  return code ? code.data : null;
};

const APP = process.argv[2];
const SHOTS = process.argv[3];
const BASE = 'http://localhost:8765/notes-app/';
const TOKEN = 'github_pat_11AAAAAAA0' + 'x'.repeat(72);
const NEW_TOKEN = 'github_pat_11BBBBBBB0' + 'y'.repeat(72);

(async () => {
  const server = await startServer(APP, 8765);
  const gh = new FakeGitHub();
  const gh2 = new FakeGitHub(); // a second repository, tester/notes2
  gh2.repo = 'notes2';
  gh.token = gh2.token = TOKEN;

  // GET /user/repos: which repositories the token can see.
  const userRepos = { mode: 'ok', list: [['tester', 'notes', true], ['tester', 'hello-world', false]] };
  const cors = { 'access-control-allow-origin': '*', 'access-control-allow-headers': 'authorization, content-type, accept' };
  const handleUserRepos = (route) => {
    const req = route.request();
    if (req.method() === 'OPTIONS') return route.fulfill({ status: 204, headers: cors });
    if (gh.offline) return route.abort('internetdisconnected');
    const json = (status, body) => route.fulfill({ status, headers: cors, contentType: 'application/json', body: JSON.stringify(body) });
    if (req.headers()['authorization'] !== 'Bearer ' + gh.token) return json(401, { message: 'Bad credentials' });
    if (userRepos.mode === 'forbidden') return json(403, { message: 'Resource not accessible by personal access token' });
    return json(200, userRepos.list.map(([owner, name, priv]) => ({ name, full_name: owner + '/' + name, owner: { login: owner }, private: priv })));
  };
  const routeApi = async (ctx) => {
    await ctx.addInitScript(() => { self.NOTES_SYNC_EVERY = 3000; }); // these tests expect quick syncing
    await ctx.route('https://api.github.com/**', (r) => {
      const p = new URL(r.request().url()).pathname;
      if (p === '/user/repos') return handleUserRepos(r);
      return (p.startsWith('/repos/tester/notes2') ? gh2 : gh).handle(r);
    });
  };

  const browser = await chromium.launch();
  // Service workers off here so Playwright can see every API request; test-pwa.js covers the service worker.
  const context = await browser.newContext({ serviceWorkers: 'block', viewport: { width: 1200, height: 780 }, acceptDownloads: true });
  await context.grantPermissions(['clipboard-read', 'clipboard-write'], { origin: 'http://localhost:8765' });
  await routeApi(context);
  const page = await context.newPage();
  const problems = [];
  page.on('pageerror', (e) => problems.push('pageerror: ' + e.message));
  page.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) problems.push('console: ' + m.text()); });

  const label = () => page.textContent('#sync-label');
  const titles = () => page.$$eval('.note-title', (els) => els.map((e) => e.textContent));
  const synced = () => waitFor(async () => (await label()) === 'Synced', 'status "Synced"');
  const lastSync = () => page.evaluate(() => self.NotesDB.kvGet('lastSync'));
  const syncNow = async () => {
    const before = await lastSync();
    await page.click('#sync-btn');
    await waitFor(async () => (await lastSync()) !== before, 'a new sync to finish');
    await synced();
  };
  const fileWith = (text, repo = gh) => repo.notes().find(([, c]) => c === text);
  const submitToken = async (token) => {
    await page.fill('#setup-token', token);
    await page.click('#setup-submit');
  };

  try {
    console.log('Works without GitHub');
    await page.goto(BASE);
    await page.waitForSelector('#main:not([hidden])');
    ok(true, 'app opens straight to the notes, with no sign-in');
    ok((await label()) === 'Set up sync', 'status button offers "Set up sync"');
    ok(await page.isHidden('#nudge'), 'no backup prompt while there are no notes');
    await page.click('#new-btn');
    await page.waitForFunction(() => document.activeElement.id === 'editor', null, { timeout: 3000 });
    await page.fill('#editor', 'Ideas\nWritten before connecting GitHub');
    await page.click('#new-btn');
    await page.fill('#editor', 'Packing list\nPassport, charger');
    await waitFor(async () => (await label()) === 'Not backed up', '"Not backed up" status');
    ok(true, 'status says "Not backed up" once there are notes');
    ok(await page.isVisible('#nudge'), 'a prompt suggests backing up to GitHub');
    ok(!(await page.isVisible('.unsynced-dot')) && !(await page.textContent('#note-meta')).includes('not synced'), 'no "not synced" markers while GitHub is not connected');
    await page.screenshot({ path: path.join(SHOTS, '0-local.png') });
    await page.click('#nudge-dismiss');
    ok(await page.isHidden('#nudge'), '"Not now" hides the prompt');
    await page.reload();
    await page.waitForSelector('#main:not([hidden])');
    await waitFor(async () => (await titles()).length === 2, 'notes listed after reload', 5000);
    ok((await titles()).join() === 'Packing list,Ideas', 'notes survive a reload');
    ok(await page.isHidden('#nudge'), 'the prompt stays hidden after "Not now"');
    ok(gh.requests.length === 0, 'nothing is sent to GitHub before connecting');

    console.log('Download');
    await page.click('#settings-btn');
    await page.waitForSelector('#setup:not([hidden])');
    ok((await page.textContent('#setup-title')) === 'Back up & sync', 'settings shows the GitHub connect screen');
    ok((await page.textContent('#device-text')).includes('2 notes are saved only in this browser'), 'it warns that the notes exist only in this browser');
    ok(await page.isHidden('#disconnect-actions'), 'no disconnect buttons when not connected');
    await page.screenshot({ path: path.join(SHOTS, '0-connect.png') });
    const [download] = await Promise.all([page.waitForEvent('download'), page.click('#export-btn')]);
    const zipPath = path.join(SHOTS, 'export.zip');
    await download.saveAs(zipPath);
    ok(/^notes-\d{4}-\d{2}-\d{2}\.zip$/.test(download.suggestedFilename()), 'download is named notes-<date>.zip');
    const listing = execFileSync('python', ['-I', '-c',
      'import sys,zipfile; z=zipfile.ZipFile(sys.argv[1]); assert z.testzip() is None; print("|".join(z.namelist())); print(z.read("Ideas.md").decode("utf-8"))',
      zipPath]).toString();
    ok(listing.startsWith('Packing list.md|Ideas.md'), 'zip has one .md file per note, named after its title');
    ok(listing.includes('Written before connecting GitHub'), 'zip opens in Python with valid checksums and intact text');

    console.log('Connecting GitHub later');
    await page.click('#setup-cancel');
    await page.waitForSelector('#main:not([hidden])');
    ok(true, '"Not now" returns to the notes');
    await page.click('#sync-btn');
    await page.waitForSelector('#setup:not([hidden])');
    ok(true, 'the "Not backed up" button opens the connect screen');

    ok(await page.isHidden('#setup-repo'), 'there is no repository field to fill in');
    const link = new URL(await page.getAttribute('#token-link', 'href'));
    const q = link.searchParams;
    ok(link.origin + link.pathname === 'https://github.com/settings/personal-access-tokens/new', 'step 1 links to GitHub\'s new fine-grained token page');
    ok(q.get('name').startsWith('Notes · Windows · ') && q.get('name').length <= 40, `token name is pre-filled ("${q.get('name')}")`);
    ok(q.get('expires_in') === '366' && q.get('contents') === 'write' && !q.has('target_name'), 'pre-filled: 1-year expiry and Contents read/write');
    ok((await page.getAttribute('#token-link', 'target')) === '_blank', 'GitHub opens in a new tab, so the app stays open');

    await submitToken('github_pat_wrong');
    await waitFor(async () => (await page.textContent('#setup-error')).includes("didn't accept this token"), 'bad token message');
    ok(true, 'a wrong token is rejected with a clear message');

    userRepos.list = [['tester', 'hello-world', false]];
    await submitToken(TOKEN);
    await waitFor(async () => (await page.textContent('#setup-error')).includes("can't reach a private repository"), 'no private repo message');
    ok(true, 'a token without a private repository explains how to fix it');
    userRepos.list = [['tester', 'notes', true], ['tester', 'hello-world', false]];

    await page.fill('#setup-token', '');
    await page.evaluate((t) => navigator.clipboard.writeText(t), TOKEN);
    await page.click('#paste-btn');
    await page.waitForSelector('#main:not([hidden])');
    ok(true, 'pressing Paste connects straight away, no other fields');
    await waitFor(async () => (await page.textContent('#toast-msg')) === 'Connected to tester/notes.', 'connected toast');
    ok(true, 'the notes repository is found automatically (the public repo is ignored)');
    await waitFor(() => fileWith('Ideas\nWritten before connecting GitHub') && fileWith('Packing list\nPassport, charger'), 'local notes uploaded');
    await synced();
    ok(true, 'connecting uploads the notes written before');
    ok(await page.isHidden('#nudge'), 'backup prompt is gone once connected');

    console.log('Creating and editing');
    await page.click('#new-btn');
    await page.waitForFunction(() => document.activeElement.id === 'editor', null, { timeout: 3000 });
    ok(true, 'new note focuses the editor');
    const text1 = '# Shopping list\nMilk, eggs ☕ and café crème 🥐\n- bread';
    await page.fill('#editor', text1);
    await waitFor(async () => (await label()) === '1 unsynced', 'unsynced status', 2000);
    ok(true, 'status shows "1 unsynced" right after typing');
    await waitFor(() => fileWith(text1), 'note uploaded to GitHub');
    await synced();
    ok(true, 'note is saved to GitHub with exact text (emoji + accents intact)');
    ok(gh.commits.includes('Add note: Shopping list'), 'commit message uses the note title');
    ok((await titles())[0] === 'Shopping list', 'list shows the title without the # heading marker');

    const text1b = text1 + '\n- butter';
    await page.fill('#editor', text1b);
    await waitFor(() => fileWith(text1b), 'edit uploaded');
    ok(gh.commits.includes('Update note: Shopping list'), 'edits update the same file');
    ok(gh.notes().filter(([, c]) => c.includes('Shopping list')).length === 1, 'no duplicate file is created');

    console.log('Changes from another device');
    gh.set('notes/20260101-120000-abcd.md', 'From my phone\nWritten elsewhere');
    await syncNow();
    ok((await titles()).includes('From my phone'), 'note created on another device appears');

    const [path1] = fileWith(text1b);
    gh.set(path1, text1b + '\n- jam (added on phone)');
    await syncNow();
    ok((await page.inputValue('#editor')).includes('jam (added on phone)'), 'open note updates with remote edit');

    gh.del('notes/20260101-120000-abcd.md');
    await syncNow();
    ok(!(await titles()).includes('From my phone'), 'note deleted on another device disappears');

    console.log('Offline editing and conflicts');
    gh.offline = true;
    await context.setOffline(true);
    await page.waitForFunction(() => !navigator.onLine);
    const offlineText = text1b + '\n- jam (added on phone)\n- cheese (added offline)';
    await page.fill('#editor', offlineText);
    await waitFor(async () => (await label()) === 'Offline · 1 unsynced', 'offline status');
    ok(true, 'offline edit is kept and status says "Offline · 1 unsynced"');

    await page.click('#new-btn');
    await page.fill('#editor', 'Written offline\nNo signal here');
    await waitFor(async () => (await label()) === 'Offline · 2 unsynced', 'two pending');
    ok(true, 'new note can be created offline');

    // (Service worker is off in this test, so reload with the browser online but GitHub unreachable.)
    await context.setOffline(false);
    await page.reload();
    await page.waitForSelector('#main:not([hidden])');
    await waitFor(async () => (await titles()).includes('Written offline'), 'notes listed after reload', 5000);
    ok(true, 'unsynced notes survive a reload (stored on device)');
    await waitFor(async () => (await label()) === 'Offline · 2 unsynced', 'GitHub unreachable status');
    ok(true, 'GitHub being unreachable is shown as offline, not as an error');
    await context.setOffline(true);

    const remoteText = text1b + '\n- jam (added on phone)\n- apples (phone, offline time)';
    gh.set(path1, remoteText);

    gh.offline = false;
    await context.setOffline(false);
    await waitFor(() => fileWith('Written offline\nNo signal here'), 'offline note uploaded after reconnect');
    await synced();
    ok(true, 'reconnecting syncs automatically');
    ok(gh.files.get(path1) === remoteText, "other device's version is kept in the original note");
    const copy = gh.notes().find(([, c]) => c.startsWith('# Shopping list (conflict copy)'));
    ok(!!copy && copy[1].includes('cheese (added offline)'), 'this device\'s version is saved as a "(conflict copy)" note');
    ok((await page.textContent('#toast-msg')).includes('both versions were kept'), 'user is told about the conflict');
    await page.screenshot({ path: path.join(SHOTS, '2-desktop.png') });

    console.log('Delete and undo');
    await page.click('.note-item:has-text("Written offline")');
    await page.click('#delete-btn');
    await waitFor(async () => (await page.textContent('#toast-msg')) === 'Note deleted' && (await page.isVisible('#toast-action')), 'undo toast');
    ok(!(await titles()).includes('Written offline'), 'delete removes the note from the list and shows an Undo toast');
    await page.click('#toast-action');
    await waitFor(async () => (await titles()).includes('Written offline'), 'note restored');
    ok(true, 'undo brings the note back');
    await page.waitForTimeout(3500);
    await synced();
    ok(!!fileWith('Written offline\nNo signal here'), 'undone note is still on GitHub');

    await page.click('.note-item:has-text("Written offline")');
    await page.click('#delete-btn');
    await waitFor(() => !fileWith('Written offline\nNo signal here'), 'file deleted on GitHub');
    ok(gh.commits.includes('Delete note: Written offline'), 'delete removes the file from GitHub');

    console.log('Empty notes, search');
    const before = gh.notes().length;
    await page.click('#new-btn');
    await page.click('.note-item:has-text("Packing list")');
    ok(!(await titles()).includes('Untitled'), 'an empty new note is discarded when you leave it');
    await page.waitForTimeout(3500);
    ok(gh.notes().length === before, 'empty notes are never uploaded');

    await page.fill('#search', 'apples');
    ok((await titles()).length === 1, 'search filters by note text');
    await page.fill('#search', 'zzz-nothing');
    ok((await page.textContent('#empty-list')) === 'No notes match your search.', 'search shows a no-results message');
    await page.fill('#search', '');

    console.log('Phone layout');
    await page.setViewportSize({ width: 390, height: 800 });
    if (await page.isVisible('.sidebar')) await page.click('.note-item >> nth=0');
    await waitFor(async () => (await page.isVisible('#editor')) && !(await page.isVisible('.sidebar')), 'editor full screen');
    ok(true, 'opening a note on a phone shows the editor full screen');
    await page.screenshot({ path: path.join(SHOTS, '3-phone-editor.png') });
    await page.goBack();
    await waitFor(async () => (await page.isVisible('.sidebar')) && !(await page.isVisible('#editor')), 'back to list');
    ok(page.url().startsWith(BASE), 'Android back button returns to the list and stays in the app');
    await page.screenshot({ path: path.join(SHOTS, '4-phone-list.png') });
    await page.click('.note-item >> nth=0');
    await page.click('#back-btn');
    await waitFor(async () => await page.isVisible('.sidebar'), 'in-app back');
    ok(true, 'in-app back button works too');

    console.log('Share target');
    await page.goto(BASE + '?share_title=Good%20article&share_text=Worth%20reading%20later&share_url=https%3A%2F%2Fexample.com%2Fpost');
    await page.waitForSelector('#main:not([hidden])');
    await waitFor(async () => (await page.inputValue('#editor')).length > 0, 'shared note opened');
    ok((await page.inputValue('#editor')) === 'Good article\n\nWorth reading later\n\nhttps://example.com/post', 'shared text becomes a new note');
    ok(!page.url().includes('share_'), 'share parameters are removed from the address');
    await waitFor(() => fileWith('Good article\n\nWorth reading later\n\nhttps://example.com/post'), 'shared note uploaded');
    ok(true, 'shared note syncs to GitHub');

    console.log('Token problems');
    gh.token = gh2.token = NEW_TOKEN; // the old token expired
    await page.setViewportSize({ width: 1200, height: 780 });
    await page.click('#sync-btn');
    await waitFor(async () => (await label()) === 'Token rejected', 'token rejected status');
    ok(true, 'expired/revoked token shows "Token rejected"');
    await page.click('#sync-btn');
    ok((await page.textContent('#toast-action')) === 'Settings', 'clicking it offers a way to Settings');
    await page.click('#toast-action');
    await page.waitForSelector('#setup:not([hidden])');
    ok((await page.textContent('#setup-lede')).includes('no longer accepts'), 'Settings explains the token stopped working');
    ok(await page.isVisible('#token-link') && await page.isHidden('#phone-section'), 'the two token steps are shown straight away');
    ok(new URL(await page.getAttribute('#token-link', 'href')).searchParams.get('target_name') === 'tester', 'the new-token link is pre-filled for the same account');
    await page.evaluate((t) => navigator.clipboard.writeText(t), NEW_TOKEN);
    await page.click('#paste-btn');
    await page.waitForSelector('#main:not([hidden])');
    await synced();
    ok((await page.textContent('#toast-msg')) === 'Token updated.', 'pasting a new token fixes it and sync recovers');

    console.log('Set up a phone with a QR code');
    await page.click('#settings-btn');
    ok(await page.isVisible('#phone-section') && await page.isHidden('#token-form'), 'Settings offers "Set up your phone" (token form tucked away)');
    ok(await page.isHidden('#qr-panel'), 'the QR code is hidden until you ask for it');
    await page.click('#qr-show');
    await page.waitForSelector('#qr-code svg');
    ok(/^[12]:\d\d$/.test(await page.textContent('#qr-countdown')), `it shows a countdown before hiding (${await page.textContent('#qr-countdown')})`);
    await page.screenshot({ path: path.join(SHOTS, '7-qr.png') });
    const scanned = decodeQr(await page.locator('#qr-code').screenshot());
    ok(!!scanned, 'a standard QR reader can read the code');
    ok(scanned.startsWith(BASE + '#connect=') && scanned.includes(encodeURIComponent(NEW_TOKEN)), 'it holds the app link with the repo and token after #');

    const phoneCtx = await browser.newContext({ serviceWorkers: 'block', viewport: { width: 390, height: 800 } });
    await routeApi(phoneCtx);
    const phone = await phoneCtx.newPage();
    phone.on('pageerror', (e) => problems.push('phone pageerror: ' + e.message));
    await phone.goto(scanned);
    await phone.waitForSelector('#main:not([hidden])');
    await waitFor(async () => (await phone.textContent('#sync-label')) === 'Synced', 'phone synced');
    ok(true, 'scanning it on the phone connects with no typing at all');
    const phoneTitles = await phone.$$eval('.note-title', (els) => els.map((e) => e.textContent));
    ok(phoneTitles.includes('Shopping list') && phoneTitles.includes('Packing list'), 'the phone downloads all the notes');
    ok(!phone.url().includes('#') && !phone.url().includes('github_pat'), 'the token is removed from the phone\'s address bar');
    await phone.screenshot({ path: path.join(SHOTS, '8-phone-connected.png') });
    await phoneCtx.close();

    await page.click('#qr-hide');
    ok(await page.isHidden('#qr-panel') && (await page.$('#qr-code svg')) === null, '"Hide code" removes the QR code');

    const badCtx = await browser.newContext({ serviceWorkers: 'block', viewport: { width: 390, height: 800 } });
    await routeApi(badCtx);
    const bad = await badCtx.newPage();
    await bad.goto(BASE + '#connect=tester%2Fnotes&t=github_pat_revoked000000000000000000');
    await bad.waitForSelector('#setup-error:not([hidden])');
    ok((await bad.textContent('#setup-error')).includes("didn't accept this token"), 'an old or revoked QR code shows a clear error');
    await badCtx.close();
    await page.click('#setup-done');
    await page.waitForSelector('#main:not([hidden])');

    console.log('Dark mode');
    await page.emulateMedia({ colorScheme: 'dark' });
    await page.click('.note-item:has-text("Shopping list")');
    await page.screenshot({ path: path.join(SHOTS, '5-desktop-dark.png') });
    await page.emulateMedia({ colorScheme: 'light' });

    console.log('Disconnect and reconnect');
    await page.click('#settings-btn');
    ok(await page.isVisible('#disconnect-actions'), 'settings shows the disconnect options when connected');
    await page.screenshot({ path: path.join(SHOTS, '6-settings.png') });
    const filesBefore = gh.notes().length;
    const titlesBefore = (await titles()).sort().join();
    await page.click('#setup-disconnect');
    await page.waitForSelector('#main:not([hidden])');
    await waitFor(async () => (await label()) === 'Not backed up', 'local mode again');
    ok((await titles()).sort().join() === titlesBefore, 'disconnecting keeps every note on the device');

    const reqs = gh.requests.length;
    await page.click('.note-item:has-text("Packing list")');
    await page.fill('#editor', 'Packing list\nPassport, charger, adapter (edited while disconnected)');
    await page.click('.note-item:has-text("Good article")');
    await page.click('#delete-btn');
    await page.waitForTimeout(3500);
    ok(gh.requests.length === reqs, 'nothing is sent to GitHub while disconnected');

    // Reconnect, this time with a token that isn't allowed to list repositories (fallback path).
    userRepos.mode = 'forbidden';
    await page.click('#sync-btn');
    await submitToken(NEW_TOKEN);
    await page.waitForSelector('#repo-field:not([hidden])');
    ok((await page.textContent('#setup-error')).includes("Enter the repository's name"), "if the repo can't be found automatically, it asks for the name instead");
    gh.private = false;
    await page.fill('#setup-repo', 'tester/notes');
    await page.click('#setup-submit');
    await waitFor(async () => (await page.textContent('#setup-error')).includes('public'), 'public repo warning');
    ok(true, 'a public repository is refused');
    gh.private = true;
    await page.click('#setup-submit');
    await page.waitForSelector('#main:not([hidden])');
    userRepos.mode = 'ok';
    await waitFor(() => fileWith('Packing list\nPassport, charger, adapter (edited while disconnected)'), 'offline-mode edit uploaded');
    await waitFor(() => !gh.notes().some(([, c]) => c.startsWith('Good article')), 'offline-mode delete applied');
    await synced();
    ok(true, 'edits and deletes made while disconnected are applied on reconnect');
    ok(!gh.notes().some(([, c]) => c.includes('(conflict copy)') && c.includes('Packing')), 'reconnecting to the same repo does not create conflict copies');
    ok(gh.notes().length === filesBefore - 1, 'no duplicate files after reconnecting');

    console.log('Moving to a different repository');
    await page.click('#settings-btn');
    await page.click('#setup-disconnect');
    await page.waitForSelector('#main:not([hidden])');
    userRepos.list = [['tester', 'notes2', true], ['tester', 'notes', true], ['tester', 'hello-world', false]];
    await page.click('#sync-btn');
    await submitToken(NEW_TOKEN);
    await page.waitForSelector('#repo-picker:not([hidden])');
    const options = await page.$$eval('#repo-options button', (els) => els.map((e) => e.textContent));
    ok(options.join() === 'tester/notes,tester/notes2', 'a token with several private repos offers a choice ("notes" first)');
    await page.screenshot({ path: path.join(SHOTS, '9-picker.png') });
    await page.click('#repo-options button:has-text("tester/notes2")');
    await page.waitForSelector('#main:not([hidden])');
    await waitFor(() => gh2.notes().length === filesBefore - 1, 'all notes uploaded to the new repo');
    await synced();
    ok(gh2.notes().length === filesBefore - 1, 'connecting a different repo after disconnecting uploads all notes there');
    ok(gh.notes().length === filesBefore - 1, 'the first repo is left untouched');

    console.log('Remove notes from this device');
    await page.click('#settings-btn');
    await page.click('#setup-wipe');
    ok((await page.textContent('#setup-wipe')) === 'Press again to remove notes from this device', 'removing notes asks for a second press');
    await page.click('#setup-wipe');
    await page.waitForSelector('#main:not([hidden])');
    await waitFor(async () => (await label()) === 'Set up sync', 'empty local mode');
    const left = await page.evaluate(() => self.NotesDB.getAll().then((n) => n.length));
    ok(left === 0 && (await page.textContent('#empty-list')) === 'No notes yet.', '"Disconnect and remove notes" empties this device');
    ok(gh2.notes().length === filesBefore - 1, 'the notes are still on GitHub afterwards');

    ok(problems.length === 0, 'no JavaScript errors' + (problems.length ? ':\n    ' + problems.join('\n    ') : ''));
    console.log(`\nAll ${count()} checks passed.`);
  } catch (err) {
    console.error('\n' + err.message);
    if (problems.length) console.error('Page errors:\n  ' + problems.join('\n  '));
    console.error('Recent API requests:\n  ' + gh.requests.slice(-8).join('\n  ') + '\n  (repo 2) ' + gh2.requests.slice(-4).join('\n  '));
    await page.screenshot({ path: path.join(SHOTS, 'failure.png') }).catch(() => {});
    process.exitCode = 1;
  } finally {
    await browser.close();
    server.close();
  }
})();

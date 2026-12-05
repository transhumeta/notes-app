// Tests for: Markdown preview, tags, sort, pins, version history, restoring deleted notes,
// combining edits from two devices, one active window, sending on close, token expiry.
const { chromium } = require('@playwright/test');
const path = require('path');
const { startServer, FakeGitHub, waitFor, ok, count } = require('./lib');

const APP = process.argv[2];
const SHOTS = process.argv[3];
const BASE = 'http://localhost:8772/notes-app/';
const DAY = 24 * 60 * 60 * 1000;

(async () => {
  const server = await startServer(APP, 8772);
  const gh = new FakeGitHub();
  const browser = await chromium.launch();
  const problems = [];
  const newDevice = async (name, viewport = { width: 1200, height: 800 }) => {
    const ctx = await browser.newContext({ serviceWorkers: 'block', viewport });
    await ctx.addInitScript(() => { self.NOTES_SYNC_EVERY = 3000; });
    await ctx.route('https://api.github.com/**', (r) => gh.handle(r));
    return ctx;
  };
  const watch = (p, name) => {
    p.on('pageerror', (e) => problems.push(`${name}: ${e.message}`));
    p.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) problems.push(`${name}: ${m.text()}`); });
    p.on('dialog', (d) => { problems.push(`${name}: unexpected dialog "${d.message()}"`); d.dismiss(); });
  };
  const connect = async (p) => {
    await p.goto(BASE);
    await p.waitForSelector('#main:not([hidden])');
    await p.click('#sync-btn');
    await p.fill('#setup-token', 'good-token');
    await p.click('#setup-submit');
    await waitFor(async () => (await p.textContent('#sync-label')) === 'Synced', 'connected');
  };
  const titles = (p) => p.$$eval('.note-title', (els) => els.map((e) => e.textContent.replace(/^Pinned: /, '')));
  const write = async (p, text) => {
    await p.click('#new-btn');
    await p.waitForFunction(() => document.activeElement.id === 'editor');
    await p.fill('#editor', text);
    await p.waitForTimeout(400);
  };
  const fileWith = (pred) => gh.notes().find(([, c]) => (typeof pred === 'string' ? c === pred : pred(c)));
  const synced = (p) => waitFor(async () => (await p.textContent('#sync-label')) === 'Synced', 'synced', 15000);

  const ctxA = await newDevice('A');
  const A = await ctxA.newPage();
  watch(A, 'A');

  try {
    await connect(A);

    console.log('Markdown preview');
    const md = [
      '# Trip plan',
      'Some **bold**, *italic*, ~~old~~ and `code`.',
      '',
      '## Packing',
      '- [ ] passport',
      '- [x] charger',
      '- socks',
      '',
      '1. first',
      '2. second',
      '',
      '> a quote',
      '',
      'Links: [docs](https://example.com/docs) and https://example.org/x',
      'Bad: [click](javascript:alert(1)) <img src=x onerror="window.__xss=1"> #travel #todo',
      '',
      '```',
      '<b>not bold</b>',
      '```',
    ].join('\n');
    await write(A, md);
    await A.click('#preview-btn');
    await A.waitForSelector('#preview:not([hidden])');
    ok(await A.isHidden('#editor'), 'Preview replaces the editor');
    const pv = await A.evaluate(() => {
      const p = document.getElementById('preview');
      return {
        h1: p.querySelector('h1') && p.querySelector('h1').textContent,
        h2: p.querySelector('h2') && p.querySelector('h2').textContent,
        strong: p.querySelector('strong') && p.querySelector('strong').textContent,
        em: !!p.querySelector('em'), del: !!p.querySelector('del'), code: !!p.querySelector('p code'),
        tasks: [...p.querySelectorAll('li.md-task input')].map((b) => b.checked),
        ol: p.querySelectorAll('ol li').length, quote: !!p.querySelector('blockquote'),
        links: [...p.querySelectorAll('a')].map((a) => a.getAttribute('href')),
        targets: [...p.querySelectorAll('a')].every((a) => a.target === '_blank' && a.rel.includes('noopener')),
        img: !!p.querySelector('img'), pre: p.querySelector('pre') && p.querySelector('pre').textContent,
        tags: [...p.querySelectorAll('.md-tag')].map((t) => t.textContent),
      };
    });
    ok(pv.h1 === 'Trip plan' && pv.h2 === 'Packing', 'headings are formatted');
    ok(pv.strong === 'bold' && pv.em && pv.del && pv.code, 'bold, italic, strikethrough and code are formatted');
    ok(JSON.stringify(pv.tasks) === '[false,true]' && pv.ol === 2 && pv.quote, 'task lists, numbered lists and quotes are formatted');
    ok(JSON.stringify(pv.links) === '["https://example.com/docs","https://example.org/x"]' && pv.targets, 'links work and open in a new tab');
    ok(!pv.links.some((l) => /javascript/i.test(l)) && !pv.img && pv.pre === '<b>not bold</b>', 'unsafe links and HTML in a note are shown as text, never run');
    ok(!(await A.evaluate(() => window.__xss)), 'no script from the note ran');
    ok(JSON.stringify(pv.tags) === '["#travel","#todo"]', '#tags are highlighted');
    await A.screenshot({ path: path.join(SHOTS, '20-preview.png') });

    await A.click('#preview li.md-task input >> nth=0');
    await waitFor(async () => (await A.inputValue('#editor')).includes('- [x] passport'), 'task ticked in text', 3000);
    ok(true, 'ticking a checkbox in the preview ticks it in the note');
    await A.click('#preview-btn');
    ok(await A.isVisible('#editor') && (await A.getAttribute('#preview-btn', 'aria-pressed')) === 'false', 'the same button returns to editing');

    console.log('Tags, sort and pins');
    await write(A, 'Alpha note\n#todo and #work');
    await A.waitForTimeout(1100); // note ids record the creation time to the second
    await write(A, 'Zulu note\nnothing tagged');
    await A.waitForTimeout(1100);
    await write(A, 'Middle note\n#work only');
    await A.click('.note-item:has-text("Trip plan")'); // leave the last note (sends it)
    const chips = await A.$$eval('.tag-chip', (els) => els.map((e) => e.textContent));
    ok(JSON.stringify(chips) === '["#todo","#travel","#work"]', 'tags used in notes appear as filter buttons');
    await A.click('.tag-chip:has-text("#work")');
    const workList = (await titles(A)).filter((t) => t !== 'Trip plan'); // the open note always stays listed
    ok(workList.sort().join() === 'Alpha note,Middle note', 'choosing a tag shows only notes with it');
    await A.click('.tag-chip:has-text("#work")');
    ok((await titles(A)).length === 4, 'choosing it again shows all notes');
    await A.selectOption('#sort-select', 'title');
    ok((await titles(A)).join() === 'Alpha note,Middle note,Trip plan,Zulu note', 'notes can be sorted by title');
    await A.selectOption('#sort-select', 'created');
    ok((await titles(A))[0] === 'Middle note', '…or newest first');
    await A.click('.note-item:has-text("Zulu note")');
    await A.click('#pin-btn');
    ok((await titles(A))[0] === 'Zulu note' && (await A.getAttribute('#pin-btn', 'aria-pressed')) === 'true', 'a pinned note stays at the top');
    await A.reload();
    await A.waitForSelector('#main:not([hidden])');
    await waitFor(async () => (await titles(A)).length === 4, 'list loaded');
    ok((await titles(A))[0] === 'Zulu note' && (await A.inputValue('#sort-select')) === 'created', 'pins and sort order are remembered');
    await A.screenshot({ path: path.join(SHOTS, '21-tags-pins.png') });

    console.log('Version history');
    await A.click('.note-item:has-text("Alpha note")');
    await A.fill('#editor', 'Alpha note\nsecond version #todo #work');
    await A.click('.note-item:has-text("Zulu note")'); // leaving sends it
    await waitFor(() => fileWith('Alpha note\nsecond version #todo #work'), 'v2 sent', 5000);
    await A.click('.note-item:has-text("Alpha note")');
    await A.fill('#editor', 'Alpha note\nthird version, oops deleted the tags');
    await A.click('.note-item:has-text("Zulu note")');
    await waitFor(() => fileWith('Alpha note\nthird version, oops deleted the tags'), 'v3 sent', 5000);
    await A.click('.note-item:has-text("Alpha note")');
    await A.click('#history-btn');
    await A.waitForSelector('#history-list button');
    const versions = await A.$$eval('#history-list button', (els) => els.map((e) => e.textContent));
    ok(versions.length === 3 && versions[0].includes('latest'), `history lists every saved version, newest first (${versions.length})`);
    await A.click('#history-list button >> nth=2'); // the first version
    await A.waitForSelector('#history-content p');
    ok((await A.textContent('#history-content')).includes('#todo and #work'), 'choosing a version shows its text');
    await A.screenshot({ path: path.join(SHOTS, '22-history.png') });
    await A.click('#history-restore');
    await A.waitForSelector('#history-panel', { state: 'hidden' });
    ok((await A.inputValue('#editor')) === 'Alpha note\n#todo and #work', 'restoring puts that text back in the note');
    await waitFor(() => fileWith('Alpha note\n#todo and #work') && gh.commits.filter((m) => m.startsWith('Update note: Alpha')).length === 3, 'restore sent', 6000);
    ok(true, 'the restore is sent to GitHub as a new version (older versions stay in history)');

    console.log('Restoring a deleted note');
    await A.click('.note-item:has-text("Middle note")');
    await A.click('#delete-btn');
    await waitFor(() => !fileWith('Middle note\n#work only'), 'deleted on GitHub', 8000);
    await A.click('#settings-btn');
    await A.click('#deleted-btn');
    await A.waitForSelector('#deleted-list li');
    const deleted = await A.$$eval('#deleted-list .d-title', (els) => els.map((e) => e.textContent));
    ok(deleted[0] === 'Middle note', 'Settings lists deleted notes');
    await A.click('#deleted-list li >> nth=0 >> button');
    await waitFor(async () => (await A.textContent('#deleted-list li >> nth=0 >> button')) === 'Restored', 'restored', 5000);
    await A.click('#setup-done');
    ok((await titles(A)).includes('Middle note'), 'Restore brings the note back');
    await waitFor(() => fileWith('Middle note\n#work only'), 'restored note sent', 8000);
    ok(true, '…and sends it to GitHub again');

    console.log('Edits on two devices are combined');
    const ctxB = await newDevice('B', { width: 390, height: 800 });
    const B = await ctxB.newPage();
    watch(B, 'B');
    await connect(B);
    await waitFor(async () => (await titles(B)).includes('Trip plan'), 'B has notes');
    gh.delay = 0;
    // Both devices edit "Zulu note" before either syncs: A changes the first line, B adds a line.
    await A.click('.note-item:has-text("Zulu note")');
    await B.click('.note-item:has-text("Zulu note")');
    await A.fill('#editor', 'Zulu note (renamed on A)\nnothing tagged');
    await B.fill('#editor', 'Zulu note\nnothing tagged\nadded on B');
    await A.waitForTimeout(400);
    await A.click('.note-item:has-text("Trip plan")'); // A sends first
    await waitFor(() => fileWith('Zulu note (renamed on A)\nnothing tagged'), 'A sent', 5000);
    await B.click('#back-btn'); // B sends second: GitHub has a newer version, so B merges
    const mergedText = 'Zulu note (renamed on A)\nnothing tagged\nadded on B';
    await waitFor(() => fileWith(mergedText), 'merged version on GitHub', 8000);
    ok(true, 'edits to different lines of the same note on two devices are combined');
    ok(!fileWith((c) => c.includes('(conflict copy)')), 'no conflict copy was needed');
    await waitFor(async () => (await A.$$eval('.note-snippet', (els) => els.map((e) => e.textContent))).some((t) => t.includes('added on B')), 'A sees merge', 15000);
    ok(true, 'both devices end up with the combined note');
    const toasts = [await A.textContent('#toast-msg'), await B.textContent('#toast-msg')];
    ok(toasts.some((t) => t.includes('combined')), 'the device that merged says so');

    await A.click('.note-item:has-text("Trip plan")');
    await B.click('.note-item:has-text("Trip plan")');
    const tripBase = await A.inputValue('#editor');
    await A.fill('#editor', tripBase.replace('Some **bold**', 'Changed on A'));
    await B.fill('#editor', tripBase.replace('Some **bold**', 'Changed on B'));
    await A.waitForTimeout(400);
    await A.click('.note-item:has-text("Alpha note")');
    await B.click('#back-btn');
    await waitFor(() => fileWith((c) => c.startsWith('# Trip plan (conflict copy)')), 'conflict copy', 10000);
    // Whichever device reached GitHub first keeps the note; the other's version becomes the copy.
    const copy = fileWith((c) => c.startsWith('# Trip plan (conflict copy)'))[1];
    const loser = copy.includes('Changed on B') ? 'B' : 'A';
    const winner = loser === 'B' ? 'A' : 'B';
    ok(copy.includes('Changed on ' + loser) && fileWith((c) => c.startsWith('# Trip plan\n') && c.includes('Changed on ' + winner)),
      'different changes to the same line still keep both versions (one as a conflict copy)');

    console.log('One active window');
    const A2 = await ctxA.newPage();
    watch(A2, 'A2');
    await A2.goto(BASE);
    await A2.waitForSelector('#main:not([hidden])');
    await waitFor(async () => !(await A.isHidden('#standby-banner')), 'standby banner in A', 4000);
    ok(true, 'opening Notes in a second tab shows "open in another window" in the first');
    await A.screenshot({ path: path.join(SHOTS, '23-standby.png') });
    const A3 = await ctxA.newPage(); // another tab takes over again
    await A3.goto(BASE);
    await A3.waitForSelector('#main:not([hidden])');
    await waitFor(async () => !(await A.isHidden('#standby-banner')), 'standby again', 4000);
    await A.evaluate(() => document.getElementById('standby-btn').click());
    ok(await A.isHidden('#standby-banner'), '"Use this window" makes it the active one again');
    await waitFor(async () => !(await A3.isHidden('#standby-banner')), 'A3 in standby', 4000);
    ok(true, '…and the other tab steps back');
    await A3.close();
    await A2.close();
    await A.bringToFront();

    console.log('Sending edits as the app closes');
    await A.click('.note-item:has-text("Alpha note")');
    await A.fill('#editor', 'Alpha note\nwritten just before closing the app');
    await A.waitForTimeout(400);
    await A.evaluate(() => {
      Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => 'hidden' });
      document.dispatchEvent(new Event('visibilitychange'));
    });
    await waitFor(() => fileWith('Alpha note\nwritten just before closing the app'), 'sent on close', 5000);
    ok(true, 'switching away from the app sends the note you were in the middle of');
    await A.evaluate(() => {
      Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => 'visible' });
      document.dispatchEvent(new Event('visibilitychange'));
    });
    await synced(A);
    ok(gh.notes().filter(([, c]) => c.startsWith('Alpha note')).length === 1 && !fileWith((c) => c.startsWith('Alpha note (conflict copy)')), 'the next sync confirms it without duplicates or conflict copies');

    console.log('Nothing lost when the app closes right after typing');
    await A.click('.note-item:has-text("Middle note")');
    await A.fill('#editor', 'Middle note\ntyped, then the app was closed straight away');
    await A.reload(); // no pause at all: the normal save can't finish in time
    await waitFor(async () => (await titles(A)).includes('Middle note'), 'list after reload', 5000);
    await A.click('.note-item:has-text("Middle note")');
    ok((await A.inputValue('#editor')) === 'Middle note\ntyped, then the app was closed straight away', 'text typed just before closing is still there after reopening');
    await A.click('.note-item:has-text("Alpha note")');
    await waitFor(() => fileWith('Middle note\ntyped, then the app was closed straight away'), 'recovered text sent', 8000);
    ok(true, '…and it syncs like any other edit');

    console.log('Token expiry');
    ok(await A.isHidden('#token-warning'), 'no warning while the token has months left');
    await A.click('#settings-btn');
    ok(/expires around/.test(await A.textContent('#token-expiry-text')), 'Settings shows when the token expires');
    await A.click('#token-expiry-change');
    const soon = new Date(Date.now() + 5 * DAY).toISOString().slice(0, 10);
    await A.fill('#token-expiry-input', soon);
    await A.dispatchEvent('#token-expiry-input', 'change');
    await A.waitForTimeout(300);
    await A.click('#setup-done');
    await waitFor(async () => !(await A.isHidden('#token-warning')), 'warning shown', 3000);
    ok((await A.textContent('#token-warning')).includes('expires in 5 days'), 'a warning appears two weeks before the token expires');
    await A.screenshot({ path: path.join(SHOTS, '24-token-warning.png') });
    await A.click('#token-warning-btn');
    ok(await A.isVisible('#token-link'), '"Create a new token" opens the token steps');
    const qrUrl = await A.evaluate(async () => {
      const cfg = await self.NotesDB.kvGet('config');
      return { exp: cfg.tokenExpires, added: cfg.tokenAddedAt };
    });
    ok(qrUrl.exp - Date.now() < 6 * DAY && qrUrl.added > 0, 'the corrected date is saved');

    ok(problems.length === 0, 'no JavaScript errors' + (problems.length ? ':\n    ' + problems.join('\n    ') : ''));
    console.log(`\nAll ${count()} checks passed.`);
  } catch (err) {
    console.error('\n' + err.message);
    if (problems.length) console.error('Page errors:\n  ' + problems.join('\n  '));
    console.error('Recent API requests:\n  ' + gh.requests.slice(-8).join('\n  '));
    await A.screenshot({ path: path.join(SHOTS, 'failure-features.png') }).catch(() => {});
    process.exitCode = 1;
  } finally {
    await browser.close();
    server.close();
  }
})();

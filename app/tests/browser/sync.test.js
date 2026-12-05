// Written for notes-app: backup and sync to GitHub (src/sync/), against a fake
// GitHub. Builds the site with the first app (classic/) next to it, as on
// GitHub Pages, connects GitHub in the first app as a person would, then
// checks that the app brings in those notes and keeps GitHub up to date.
// Usage: node tests/browser/sync.test.js <screenshot dir>
const { execFileSync } = require('child_process');
const fs = require('fs');
const http = require('http');
const os = require('os');
const path = require('path');
const launch = require('./launch');
const { FakeGitHub } = require('../../../classic/tests/lib');

const appDir = path.resolve(__dirname, '../..');
const repoDir = path.resolve(appDir, '..');
const shots = process.argv[2] || fs.mkdtempSync(path.join(os.tmpdir(), 'sync-test-'));

const site = fs.mkdtempSync(path.join(os.tmpdir(), 'notes-site-'));
execFileSync(process.execPath, [path.join(appDir, 'src/build.mjs'), '--pages', '--all-samples', `--site-dir=${site}`], { cwd: appDir, stdio: 'ignore' });
for (const name of ['manifest.webmanifest', 'icons', 'classic']) {
	fs.cpSync(path.join(repoDir, name), path.join(site, name), { recursive: true, filter: src => !/node_modules|[/\\]tests$|[/\\]tools$/.test(src) });
}

const MIME = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'application/javascript', '.webmanifest': 'application/manifest+json', '.svg': 'image/svg+xml', '.png': 'image/png', '.wasm': 'application/wasm', '.woff2': 'font/woff2', '.woff': 'font/woff', '.ttf': 'font/ttf' };
const server = http.createServer((req, res) => {
	const url = new URL(req.url, 'http://localhost');
	let rel = decodeURIComponent(url.pathname.replace(/^\/notes-app\//, '')) || 'index.html';
	if (rel.endsWith('/')) rel += 'index.html';
	const file = path.join(site, rel);
	if (!file.startsWith(site) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404); return res.end(); }
	res.writeHead(200, { 'Content-Type': MIME[path.extname(file)] || 'application/octet-stream' });
	fs.createReadStream(file).pipe(res);
});

let failures = 0;
const check = (name, pass, detail = '') => {
	console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || !detail ? '' : `  (${detail})`}`);
	if (!pass) failures++;
};
const waitFor = async (fn, timeout = 30000) => {
	const start = Date.now();
	while (Date.now() - start < timeout) {
		try {
			if (await fn()) return true;
		} catch {
			// Not yet.
		}
		await new Promise(r => setTimeout(r, 250));
	}
	return false;
};

(async () => {
	await new Promise(r => server.listen(8792, r));
	const BASE = 'http://localhost:8792/notes-app/';
	const gh = new FakeGitHub();
	gh.set('notes/20261101-090000-abcd.md', '# Shopping list\nmilk\nbread', 'Add note: Shopping list (another device)');

	const browser = await launch();
	const context = await browser.newContext({ serviceWorkers: 'block', viewport: { width: 1280, height: 800 } });
	await context.route('https://api.github.com/**', r => gh.handle(r));
	const page = await context.newPage();
	const errors = [];
	page.on('pageerror', e => errors.push(String(e)));
	const appNotes = () => page.evaluate(() => window.joplinApp.database().selectAll('SELECT id, title, body, parent_id, deleted_time FROM notes'));
	const liveTitles = async () => (await appNotes()).filter(n => !n.deleted_time).map(n => n.title);
	const ghFile = text => gh.notes().find(([, content]) => content.includes(text));
	const noteItem = title => page.locator('.note-list-item', { hasText: title }).first();

	try {
		// ---- In the first app: connect GitHub (it downloads the note from the other device), and a note not yet sent.
		await page.goto(`${BASE}classic/`);
		await page.waitForSelector('#main:not([hidden])');
		await page.click('#sync-btn');
		await page.fill('#setup-token', 'good-token');
		await page.click('#setup-submit');
		check('first app: connected', await waitFor(async () => (await page.textContent('#sync-label')) === 'Synced'));
		await page.evaluate(() => self.NotesDB.put({ id: '20261102-100000-wxyz', content: 'Written offline\nnot sent yet', updatedAt: Date.now(), sha: null, dirty: true, deleted: false }));

		// ---- The app: the first app's notes are there when it opens, and the unsent one is sent.
		await page.goto(BASE);
		await page.waitForSelector('body.nb-ready', { timeout: 60000 });
		const titles = await liveTitles();
		check('notes from the first app are in the app when it opens', titles.includes('Shopping list') && titles.includes('Written offline'), JSON.stringify(titles));
		const imported = (await appNotes()).find(n => n.title === 'Shopping list');
		check('with their text', imported?.body === 'milk\nbread', JSON.stringify(imported?.body));
		check('in the "Notes" notebook', await page.evaluate(id => window.joplinApp.database().selectOne('SELECT title FROM folders WHERE id = ?', [id]).then(f => f?.title), imported?.parent_id) === 'Notes');
		check('the note the first app hadn\'t sent is sent', await waitFor(() => !!ghFile('not sent yet')), JSON.stringify(gh.notes().map(([p]) => p)));
		await page.waitForTimeout(1500);
		check('the sample notes are not sent', !ghFile('Start here') && !ghFile('Keyboard shortcuts'), JSON.stringify(gh.notes().map(([, c]) => c.split('\n')[0])));
		check('the Synchronise button shows it is synced', await waitFor(() => page.locator('.sidebar-sync-button.-synced').count().then(c => c > 0), 15000));

		// ---- An edit in the app goes to GitHub when another note is opened.
		await page.click('text=All notes');
		await noteItem('Shopping list').click();
		await page.click('.cm-content');
		await page.keyboard.press('Control+End');
		await page.keyboard.type('\neggs', { delay: 20 });
		await page.waitForTimeout(2500);
		await noteItem('Written offline').click();
		check('an edit is sent when another note is opened', await waitFor(() => gh.files.get('notes/20261101-090000-abcd.md') === '# Shopping list\nmilk\nbread\neggs', 20000), JSON.stringify(gh.files.get('notes/20261101-090000-abcd.md')));

		// ---- A new note in another notebook, with a tag.
		await page.locator('.sidebar .list-item-container', { hasText: 'Projects' }).first().click();
		await page.click('button:has-text("New note")');
		await page.waitForTimeout(500);
		await page.keyboard.type('Plan for Monday', { delay: 20 });
		await page.keyboard.press('Enter');
		await page.keyboard.type('Book the room', { delay: 20 });
		await page.waitForTimeout(2500);
		await noteItem('Ideas').click();
		const sent = await waitFor(() => !!ghFile('# Plan for Monday'), 25000);
		const newFile = ghFile('# Plan for Monday');
		check('a new note is sent, with its notebook in the header', sent && newFile[1].startsWith('---\nnotebook: Projects\n---\n# Plan for Monday'), JSON.stringify(newFile?.[1]));

		// ---- Changes from another device appear by themselves.
		gh.set('notes/20261101-090000-abcd.md', '# Shopping list\nmilk\nbread\neggs\ntea (from the phone)');
		check('a change on another device shows within seconds', await waitFor(async () => (await appNotes()).some(n => n.body.includes('tea (from the phone)')), 25000));
		gh.set('notes/20261103-080000-new1.md', '---\nnotebook: Personal/Trips\ntags: ["travel"]\n---\n# Lisbon\n\nFlights booked');
		check('a new note from another device arrives in its notebook', await waitFor(async () => {
			const note = (await appNotes()).find(n => n.title === 'Lisbon');
			if (!note) return false;
			const folder = await page.evaluate(id => window.joplinApp.database().selectOne('SELECT f.title AS t, p.title AS p FROM folders f LEFT JOIN folders p ON p.id = f.parent_id WHERE f.id = ?', [id]), note.parent_id);
			return folder?.t === 'Trips' && folder?.p === 'Personal';
		}, 25000));
		const tagged = await page.evaluate(() => window.joplinApp.database().selectAll('SELECT tags.title FROM note_tags JOIN tags ON tags.id = note_tags.tag_id JOIN notes ON notes.id = note_tags.note_id WHERE notes.title = \'Lisbon\''));
		check('with its tags', tagged.some(t => t.title === 'travel'), JSON.stringify(tagged));
		const offlinePath = ghFile('not sent yet')[0];
		gh.del(offlinePath);
		check('a note deleted on another device goes to the trash here', await waitFor(async () => (await appNotes()).some(n => n.title === 'Written offline' && n.deleted_time > 0), 25000));

		// ---- Deleting here deletes on GitHub.
		await noteItem('Plan for Monday').click({ button: 'right' }).catch(() => {});
		await page.keyboard.press('Escape');
		await noteItem('Plan for Monday').click();
		await page.keyboard.press('Delete');
		await page.waitForTimeout(500);
		const confirm = page.locator('button:has-text("Delete"), button:has-text("OK")').first();
		if (await confirm.isVisible().catch(() => false)) await confirm.click();
		await page.click('.sidebar-sync-button');
		check('a note deleted here is deleted on GitHub', await waitFor(() => !ghFile('# Plan for Monday'), 25000));

		await page.screenshot({ path: path.join(shots, 'sync.png') });

		// ---- Version history: an earlier version, restored, goes to GitHub as a new edit.
		await page.click('text=All notes');
		await noteItem('Shopping list').click();
		await page.waitForTimeout(500);
		await page.click('[title="Version history"]');
		check('version history lists the note\'s versions', await waitFor(() => page.locator('.nb-history-list button').count().then(c => c >= 3), 15000));
		await page.locator('.nb-history-list button').last().click();
		check('an earlier version can be read', await waitFor(() => page.locator('.nb-history-body').innerText().then(t => t.trim() === 'milk\nbread'), 10000));
		await page.screenshot({ path: path.join(shots, 'sync-history.png') });
		await page.click('button:has-text("Restore this version")');
		check('restoring it sends it to GitHub', await waitFor(() => gh.files.get('notes/20261101-090000-abcd.md') === '# Shopping list\nmilk\nbread', 30000), JSON.stringify(gh.files.get('notes/20261101-090000-abcd.md')));
		check('and the note shows it', (await appNotes()).find(n => n.title === 'Shopping list')?.body === 'milk\nbread');

		// ---- Restore a deleted note, from the GitHub button.
		await page.click('.sidebar-backup-button');
		await page.waitForSelector('.nb-backup-dialog');
		check('the GitHub button shows the connection', (await page.locator('.nb-backup-dialog').innerText()).includes('tester/notes'));
		await page.click('.nb-backup-dialog button:has-text("Restore deleted notes")');
		const deletedRow = page.locator('.nb-backup-list li', { hasText: 'Plan for Monday' });
		check('deleted notes are listed', await waitFor(() => deletedRow.count().then(c => c > 0), 15000));
		await deletedRow.locator('button').click();
		check('a deleted note comes back', await waitFor(async () => (await liveTitles()).includes('Plan for Monday'), 15000), JSON.stringify(await appNotes()));
		check('and is on GitHub again', await waitFor(() => !!ghFile('# Plan for Monday'), 30000));
		await page.waitForTimeout(3000);
		const count = async title => (await liveTitles()).filter(t => t === title).length;
		check('no note is duplicated', await count('Plan for Monday') === 1 && await count('Written offline') === 0 && await count('Shopping list') === 1,
			JSON.stringify({ plan: await count('Plan for Monday'), offline: await count('Written offline'), shopping: await count('Shopping list') }));
		await page.click('.nb-backup-dialog button:has-text("Show QR code for your phone")');
		check('the phone QR code shows', await waitFor(() => page.locator('.nb-backup-qr-code svg').count().then(c => c === 1), 10000));
		await page.screenshot({ path: path.join(shots, 'sync-backup-dialog.png') });
		await page.click('.nb-backup-dialog button:has-text("Close")');

		// ---- Another device: connected in the app itself.
		const contextB = await browser.newContext({ serviceWorkers: 'block', viewport: { width: 412, height: 860 }, isMobile: true, hasTouch: true });
		await contextB.route('https://api.github.com/**', r => gh.handle(r));
		const pageB = await contextB.newPage();
		pageB.on('pageerror', e => errors.push(`B: ${e}`));
		await pageB.goto(BASE);
		await pageB.waitForSelector('body.nb-ready', { timeout: 60000 });
		await pageB.click('.nb-phone-back').catch(() => {});
		await pageB.click('.sidebar-sync-button');
		check('Synchronise, not connected, opens the GitHub setup', await waitFor(() => pageB.locator('.nb-backup-dialog #nb-backup-token').isVisible(), 10000));
		check('with the token link filled in', (await pageB.getAttribute('.nb-backup-link-button', 'href')).startsWith('https://github.com/settings/personal-access-tokens/new?'));
		await pageB.fill('#nb-backup-token', 'wrong-token');
		await pageB.click('.nb-backup-dialog button:has-text("Connect")');
		check('a wrong token is explained', await waitFor(() => pageB.locator('.nb-backup-error').innerText().then(t => t.includes('didn\'t accept this token')), 10000));
		await pageB.screenshot({ path: path.join(shots, 'sync-connect-phone.png') });
		await pageB.fill('#nb-backup-token', 'good-token');
		await pageB.click('.nb-backup-dialog button:has-text("Connect")');
		check('the right token connects', await waitFor(() => pageB.locator('.nb-backup-dialog').innerText().then(t => t.includes('Connected to tester/notes')), 15000));
		const titlesB = () => pageB.evaluate(() => window.joplinApp.database().selectAll('SELECT title FROM notes WHERE deleted_time = 0')).then(r => r.map(n => n.title));
		check('and the notes arrive', await waitFor(async () => {
			const t = await titlesB();
			return t.includes('Shopping list') && t.includes('Lisbon') && t.includes('Plan for Monday');
		}, 30000));
		await pageB.click('.nb-backup-dialog button:has-text("Close")');
		await contextB.close();

		// ---- A phone set up from the QR code (the link it holds).
		const contextC = await browser.newContext({ serviceWorkers: 'block', viewport: { width: 412, height: 860 } });
		await contextC.route('https://api.github.com/**', r => gh.handle(r));
		const pageC = await contextC.newPage();
		pageC.on('pageerror', e => errors.push(`C: ${e}`));
		await pageC.goto(`${BASE}#connect=tester%2Fnotes&t=good-token&a=1700000000000&x=1900000000000`);
		await pageC.waitForSelector('body.nb-ready', { timeout: 60000 });
		check('the QR link connects a phone', await waitFor(() => pageC.evaluate(() => window.joplinApp.database().selectAll('SELECT title FROM notes WHERE deleted_time = 0')).then(r => r.some(n => n.title === 'Lisbon')), 30000));
		check('and the token leaves the address bar', !pageC.url().includes('good-token'), pageC.url());
		check('the token\'s expiry date comes from the other device', await pageC.evaluate(() => self.NotesDB.kvGet('config').then(c => c.tokenExpires)) === 1900000000000);
		await contextC.close();

		// ---- The first app still reads the notes, header or not.
		await page.goto(`${BASE}classic/`);
		await page.waitForSelector('#main:not([hidden])');
		await page.waitForTimeout(2000);
		const classicTitles = await page.$$eval('.note-title', els => els.map(e => e.textContent));
		check('the first app shows the same notes, with their titles', classicTitles.includes('Shopping list') && classicTitles.includes('Lisbon'), JSON.stringify(classicTitles));

		check('no page errors', errors.length === 0, errors.join(' | '));
	} catch (error) {
		console.error(error);
		failures++;
	} finally {
		await page.screenshot({ path: path.join(shots, 'sync-end.png') }).catch(() => {});
		await browser.close();
		server.close();
		fs.rmSync(site, { recursive: true, force: true });
	}
	console.log(failures ? `\n${failures} FAILED` : '\nAll sync checks passed.');
	process.exit(failures ? 1 : 0);
})();

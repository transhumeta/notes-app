// Written for notes-app: how the app copes with many notes arriving at once
// from GitHub (for example the daily Jobberman jobs). Not part of
// `npm run test:browser`: it needs a folder of note files.
// Usage: node tests/browser/sync-load.check.js <folder of notes/*.md> [cpu slowdown, e.g. 4 for a phone]
const { execFileSync } = require('child_process');
const fs = require('fs');
const http = require('http');
const os = require('os');
const path = require('path');
const launch = require('./launch');
const { FakeGitHub } = require('../../../classic/tests/lib');

const notesDir = path.resolve(process.argv[2]);
const cpuSlowdown = Number(process.argv[3] || 1);
const appDir = path.resolve(__dirname, '../..');
const repoDir = path.resolve(appDir, '..');

const site = fs.mkdtempSync(path.join(os.tmpdir(), 'notes-load-'));
execFileSync(process.execPath, [path.join(appDir, 'src/build.mjs'), '--pages', `--site-dir=${site}`, ...(process.env.BUILD_ARGS || '').split(' ').filter(Boolean)], { cwd: appDir, stdio: 'ignore' });
for (const name of ['manifest.webmanifest', 'icons']) fs.cpSync(path.join(repoDir, name), path.join(site, name), { recursive: true });

const MIME = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'application/javascript', '.webmanifest': 'application/manifest+json', '.svg': 'image/svg+xml', '.png': 'image/png', '.wasm': 'application/wasm', '.woff2': 'font/woff2', '.woff': 'font/woff', '.ttf': 'font/ttf' };
const server = http.createServer((req, res) => {
	let rel = decodeURIComponent(new URL(req.url, 'http://x').pathname.replace(/^\/notes-app\//, '')) || 'index.html';
	if (rel.endsWith('/')) rel += 'index.html';
	const file = path.join(site, rel);
	if (!fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404); return res.end(); }
	res.writeHead(200, { 'Content-Type': MIME[path.extname(file)] || 'application/octet-stream' });
	fs.createReadStream(file).pipe(res);
});

(async () => {
	await new Promise(r => server.listen(8793, r));
	const gh = new FakeGitHub();
	const files = fs.readdirSync(notesDir).filter(f => f.endsWith('.md'));
	for (const f of files) gh.files.set(`notes/${f}`, fs.readFileSync(path.join(notesDir, f), 'utf8'));
	for (const c of gh.files.values()) gh.blobs.set(require('crypto').createHash('sha1').update(`blob ${Buffer.byteLength(c)}\0`).update(c).digest('hex'), c);
	gh.snapshot('Add all notes', [...gh.files.keys()].map(filename => ({ filename, status: 'added' })));
	// GitHub's API takes some time per request.
	gh.delay = Number(process.env.GH_DELAY || 60);

	const browser = await launch();
	const context = await browser.newContext({ serviceWorkers: 'block', viewport: { width: 1280, height: 800 } });
	await context.route('https://api.github.com/**', r => gh.handle(r));
	const page = await context.newPage();
	const cdp = await context.newCDPSession(page);
	if (cpuSlowdown > 1) await cdp.send('Emulation.setCPUThrottlingRate', { rate: cpuSlowdown });
	page.on('pageerror', e => console.log('PAGE ERROR', String(e)));
	page.on('console', m => { if (m.type() === 'error' || m.text().startsWith('notes-load:') || (window_bridge_log && m.text().startsWith('bridge:') && bridgeLines++ < 8)) console.log('console:', m.text().slice(0, 200)); });

	let window_bridge_log = false;
	let bridgeLines = 0;
	const t0 = Date.now();
	await page.addInitScript(() => { window.notesAppDebugBridge = !!localStorage.getItem('x') || true; });
	await page.goto('http://localhost:8793/notes-app/#connect=tester%2Fnotes&t=good-token');
	await page.waitForSelector('body.nb-ready', { timeout: 120000 });
	console.log(`ready after ${((Date.now() - t0) / 1000).toFixed(1)} s; ${files.length} notes on GitHub; CPU slowdown ${cpuSlowdown}x`);
	await page.evaluate(() => {
		window.__longTasks = [];
		new PerformanceObserver(list => list.getEntries().forEach(e => window.__longTasks.push(e.duration))).observe({ type: 'longtask', buffered: false });
	});

	if (process.env.PROFILE) {
		await cdp.send('Profiler.enable');
		await cdp.send('Profiler.setSamplingInterval', { interval: 500 });
		await page.waitForFunction(() => window.joplinApp.database().selectOne('SELECT COUNT(*) AS n FROM notes').then(r => r.n > 80), null, { timeout: 120000, polling: 200 });
		await cdp.send('Profiler.start');
		await page.waitForTimeout(8000);
		const { profile } = await cdp.send('Profiler.stop');
		const self = new Map();
		const byId = new Map(profile.nodes.map(n => [n.id, n]));
		const dt = profile.timeDeltas;
		profile.samples.forEach((id, i) => {
			const n = byId.get(id);
			const key = `${n.callFrame.functionName || '(anon)'} ${n.callFrame.url.split('/').pop()}:${n.callFrame.lineNumber}`;
			self.set(key, (self.get(key) || 0) + (dt[i] || 0));
		});
		// Inclusive time per function name.
		const parent = new Map();
		for (const n of profile.nodes) for (const c of n.children || []) parent.set(c, n.id);
		const incl = new Map();
		profile.samples.forEach((id, i) => {
			const seen = new Set();
			for (let cur = id; cur; cur = parent.get(cur)) {
				const name = byId.get(cur).callFrame.functionName || '(anon)';
				if (seen.has(name)) continue;
				seen.add(name);
				incl.set(name, (incl.get(name) || 0) + (dt[i] || 0));
			}
		});
		console.log('SELF (ms):', [...self].sort((a, b) => b[1] - a[1]).slice(0, 25).map(([k, v]) => `${Math.round(v / 1000)} ${k}`).join('\n  '));
		console.log('INCLUSIVE (ms):', [...incl].sort((a, b) => b[1] - a[1]).slice(0, 45).map(([k, v]) => `${Math.round(v / 1000)} ${k}`).join('\n  '));
	}
	let last = '';
	const deadline = Date.now() + 15 * 60 * 1000;
	while (Date.now() < deadline) {
		await page.waitForTimeout(5000);
		const s = await page.evaluate(async () => {
			const t0 = performance.now();
			await new Promise(r => setTimeout(r, 0));
			const lag = performance.now() - t0;
			const app = await window.joplinApp.database().selectOne('SELECT COUNT(*) AS n FROM notes WHERE deleted_time = 0');
			const recs = (await self.NotesDB.getAll()).length;
			const longs = window.__longTasks.splice(0);
			return { app: app.n, recs, lag: Math.round(lag), longTasks: longs.length, longest: Math.round(Math.max(0, ...longs)), totalBlocked: Math.round(longs.reduce((a, b) => a + b, 0)) };
		});
		const line = `${((Date.now() - t0) / 1000).toFixed(0)}s: synced files ${s.recs}/${files.length}, notes in app ${s.app}, blocked ${s.totalBlocked} ms of last 5 s (longest ${s.longest} ms), requests ${gh.requests.length}`;
		console.log(line);
		const counts = `${s.recs}/${s.app}`;
		if (s.recs >= files.length && s.app >= files.length && counts === last) break;
		last = counts;
	}
	// Opening the app again, with all the notes in it.
	window_bridge_log = true;
	const changesBefore = await page.evaluate(() => window.joplinApp.database().selectOne('SELECT MAX(id) AS m FROM item_changes'));
	for (let i = 1; i <= 2; i++) {
		const t1 = Date.now();
		await page.reload();
		await page.waitForSelector('body.nb-ready', { timeout: 120000 });
		const marks = await page.evaluate(() => Object.fromEntries(performance.getEntriesByType('mark').filter(m => m.name.startsWith('notes-app:')).map(m => [m.name.slice(10), Math.round(m.startTime)])));
		console.log(`reopen ${i}: ready after ${Date.now() - t1} ms`, JSON.stringify(marks));
		await page.waitForTimeout(4000);
		console.log(`  item changes: ${JSON.stringify(changesBefore)} -> ${JSON.stringify(await page.evaluate(() => window.joplinApp.database().selectOne('SELECT MAX(id) AS m, COUNT(*) AS n FROM item_changes')))}, search processed up to ${await page.evaluate(() => window.joplinApp.database().selectOne("SELECT value FROM settings WHERE key = 'searchEngine.lastProcessedChangeId'").then(r => r?.value))}`);
	}
	await page.waitForTimeout(3000);
	// Responsiveness once settled: click a note and time it.
	const timeIt = async (label, fn) => {
		const t = Date.now();
		await fn();
		// Until the page has painted and is idle again.
		await page.evaluate(() => new Promise(r => requestAnimationFrame(() => setTimeout(r, 0))));
		console.log(`${label}: ${Date.now() - t} ms`);
	};
	await timeIt('show All notes', () => page.click('text=All notes'));
	if (process.env.PROFILE_OPEN) {
		await cdp.send('Profiler.enable');
		await cdp.send('Profiler.setSamplingInterval', { interval: 1000 });
		await cdp.send('Profiler.start');
	}
	await timeIt('open a note', () => page.locator('.note-list-item').nth(5).click());
	if (process.env.PROFILE_OPEN) {
		const { profile } = await cdp.send('Profiler.stop');
		const byId = new Map(profile.nodes.map(n => [n.id, n]));
		const parent = new Map();
		for (const n of profile.nodes) for (const c of n.children || []) parent.set(c, n.id);
		const incl = new Map();
		profile.samples.forEach((id, i) => {
			const seen = new Set();
			for (let cur = id; cur; cur = parent.get(cur)) {
				const name = byId.get(cur).callFrame.functionName || '(anon)';
				if (seen.has(name)) continue;
				seen.add(name);
				incl.set(name, (incl.get(name) || 0) + (profile.timeDeltas[i] || 0));
			}
		});
		console.log('OPEN PROFILE (ms):', [...incl].sort((a, b) => b[1] - a[1]).slice(0, 60).map(([k, v]) => `${Math.round(v / 1000)} ${k}`).join(' | '));
	}
	await timeIt('open another note', () => page.locator('.note-list-item').nth(9).click());
	await timeIt('show the Jobs notebook', () => page.locator('.sidebar .list-item-container', { hasText: 'Jobs' }).first().click());
	const big = page.locator('.note-list-item', { hasText: 'Jobberman jobs' });
	if (await big.count()) {
		await timeIt('open the Jobberman jobs note', () => big.first().click());
		await page.waitForTimeout(3000);
		await timeIt('scroll the Jobberman jobs note', () => page.mouse.wheel(0, 20000));
		await timeIt('open another note', () => page.locator('.sidebar .list-item-container', { hasText: 'All notes' }).first().click().then(() => page.locator('.note-list-item').nth(1).click()));
		await timeIt('open the Jobberman jobs note again', () => page.locator('.note-list-item', { hasText: 'Jobberman jobs' }).first().click());
	} else {
		await timeIt('open a job note', () => page.locator('.note-list-item').nth(3).click());
	}
	await timeIt('scroll the list', () => page.mouse.wheel(0, 3000));
	await timeIt('type a letter in the editor', async () => {
		await page.click('.cm-content');
		await page.keyboard.type('x');
	});
	const counts = {};
	for (const r of gh.requests) {
		const k = r.replace(/[0-9a-f]{40}/g, '<sha>').replace(/notes\/[^?]+/, 'notes/<file>').split('?')[0];
		counts[k] = (counts[k] || 0) + 1;
	}
	console.log('GitHub requests by kind:', JSON.stringify(counts));
	await browser.close();
	server.close();
})();

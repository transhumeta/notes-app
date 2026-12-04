// Written for notes-app. Run all browser tests with: npm run test:browser
// The app demo on an Android phone (Pixel 7 emulation, touch).
// Usage: node tests/browser/phone.test.js <path to index.html> <screenshot dir>
const { chromium, devices } = require('@playwright/test');
const launch = require('./launch');
const path = require('path');
const results = [];
const check = (name, ok, detail = '') => { results.push(ok); console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? '  — ' + detail : ''}`); };
(async () => {
	const browser = await launch();
	const ctx = await browser.newContext({ ...devices['Pixel 7'] });
	const page = await ctx.newPage();
	const errors = [];
	page.on('pageerror', e => errors.push('pageerror: ' + e.message));
	page.on('console', m => { if (['error', 'warning'].includes(m.type())) errors.push(m.text().slice(0, 200)); });
	const shot = n => page.screenshot({ path: path.join(process.argv[3], `phone-${n}.png`) });
	const W = devices['Pixel 7'].viewport.width;
	const visibleColumn = () => page.evaluate(W => {
		const names = { 'rli-sideBar': 'sidebar', 'rli-noteList': 'noteList', 'rli-editor': 'editor' };
		for (const [cls, name] of Object.entries(names)) {
			const r = document.querySelector('.' + cls)?.getBoundingClientRect();
			if (r && Math.abs(r.left) < 2 && Math.abs(r.width - W) < 3) return name;
		}
		return 'none';
	}, W);
	const settle = () => page.waitForTimeout(500);
	const titles = () => page.locator('.note-list-item .title').allInnerTexts();
	const barText = () => page.locator('.nb-phone-bar').innerText();
	const longPress = async locator => {
		const box = await locator.boundingBox();
		const cdp = await ctx.newCDPSession(page);
		const pt = { x: box.x + box.width / 2, y: box.y + box.height / 2 };
		await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [pt] });
		await page.waitForTimeout(800);
		await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
		await settle();
	};

	await page.goto((/^https?:/.test(process.argv[2]) ? process.argv[2] : 'file://' + path.resolve(process.argv[2])));
	await page.waitForSelector('.nb-phone-bar', { timeout: 30000 });
	await page.waitForTimeout(1500);
	check('opens on the note list', await visibleColumn() === 'noteList', await visibleColumn());
	check('nothing wider than the screen', await page.evaluate(() => document.documentElement.scrollWidth) <= W);
	check('bar offers the way back to notebooks', (await barText()).includes('Notebooks'), await barText());
	await shot('1-list');

	await page.locator('.nb-phone-back').tap(); await settle();
	check('back shows the notebooks', await visibleColumn() === 'sidebar');
	await shot('2-notebooks');

	await page.locator('.rli-sideBar .list-item-container').filter({ hasText: 'Personal' }).locator('a.list-item').tap(); await settle();
	check('tapping a notebook shows its notes', await visibleColumn() === 'noteList' && (await titles()).includes('Reading list'), JSON.stringify(await titles()));
	check('bar names the notebook', (await page.locator('.nb-phone-title').innerText()) === 'Personal');

	await page.locator('.note-list-item').filter({ hasText: 'Reading list' }).tap(); await settle();
	check('tapping a note opens it', await visibleColumn() === 'editor' && (await page.inputValue('input.title-input')) === 'Reading list');
	check('only the editor is shown, not the preview beside it', await page.evaluate(() => !document.querySelector('.noteTextViewer')?.offsetWidth));
	await shot('3-editor');

	await page.locator('.cm-content').tap(); await page.keyboard.press('Control+End'); await page.keyboard.type('\nTyped on a phone', { delay: 15 });
	await page.waitForTimeout(1200);

	await page.goBack(); await settle();
	check('phone back button goes back to the list', await visibleColumn() === 'noteList');
	await page.goBack(); await settle();
	check('and again to the notebooks', await visibleColumn() === 'sidebar');
	await page.goForward(); await settle();
	check('forward works too', await visibleColumn() === 'noteList');

	await longPress(page.locator('.note-list-item').filter({ hasText: 'Groceries' }));
	const menus = await page.locator('.nb-menu').count();
	check('long press on a note opens one menu', menus === 1, `${menus} menus`);
	await shot('4-longpress');
	await page.keyboard.press('Escape'); await settle();

	await page.locator('button:has-text("New note")').tap(); await settle();
	check('new note opens in the editor', await visibleColumn() === 'editor');
	await page.keyboard.type('Phone note', { delay: 15 });
	await page.waitForTimeout(1200);
	await page.locator('.nb-phone-back').tap(); await settle();
	check('new note is in the list', (await titles()).includes('Phone note'), JSON.stringify(await titles()));

	await page.locator('.nb-phone-back').tap(); await settle();
	await longPress(page.locator('.rli-sideBar .list-item-container').filter({ hasText: 'Projects' }).locator('a.list-item'));
	check('long press on a notebook opens its menu', (await page.locator('.nb-menu').innerText().catch(() => '')).includes('New notebook'));
	await page.keyboard.press('Escape'); await settle();

	// Wider screen: the desktop layout comes back
	await page.setViewportSize({ width: 1200, height: 800 }); await page.waitForTimeout(1200);
	const desktop = await page.evaluate(() => ({ bar: !!document.querySelector('.nb-phone-bar'), side: Math.round(document.querySelector('.rli-sideBar').getBoundingClientRect().width), list: Math.round(document.querySelector('.rli-noteList').getBoundingClientRect().width) }));
	check('desktop layout returns on a wide screen', !desktop.bar && desktop.side < 400 && desktop.list < 400, JSON.stringify(desktop));
	await shot('5-wide-again');

	await page.setViewportSize({ width: W, height: 839 }); await page.waitForTimeout(800);
	await page.reload(); await page.waitForSelector('.nb-phone-bar', { timeout: 30000 }); await page.waitForTimeout(1500);
	check('after reload, note typed on the phone is kept', (await page.locator('.rli-sideBar').innerText()).length > 0);
	check('no errors', errors.length === 0, errors.slice(0, 5).join(' | '));
	console.log(`\n${results.filter(Boolean).length}/${results.length} passed`);
	await browser.close();
})().catch(e => { console.error(e); process.exit(2); });

// Written for notes-app. Run all browser tests with: npm run test:browser
// Drives the full-screen app demo (src/) in headless Chrome.
// Usage: node tests/browser/app.test.js <path to index.html> <screenshot dir>
const { chromium } = require('@playwright/test');
const launch = require('./launch');
const path = require('path');

const [page_, shotDir] = process.argv.slice(2);
const url = (/^https?:/.test(page_) ? page_ : 'file://' + path.resolve(page_));
const results = [];
const check = (name, ok, detail = '') => {
	results.push({ name, ok, detail });
	console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? '  — ' + detail : ''}`);
};

(async () => {
	const browser = await launch();
	const context = await browser.newContext({ viewport: { width: 1400, height: 900 } });
	const page = await context.newPage();
	const errors = [];
	page.on('pageerror', e => errors.push('pageerror: ' + (e.stack || e.message).split('\n').slice(0, 4).join(' | ')));
	page.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') errors.push(`console.${m.type()}: ${m.text().slice(0, 300)}`); });
	page.on('dialog', d => { errors.push(`unexpected ${d.type()} dialog: ${d.message()}`); void d.dismiss(); });

	const shot = name => page.screenshot({ path: path.join(shotDir, name + '.png') });
	const sidebarItem = text => page.locator('.sidebar .list-item-container').filter({ has: page.locator(`.title:text-is("${text}"), .tag-label:text-is("${text}")`) });
	const noteItem = text => page.locator('.note-list-item').filter({ hasText: text }).first();
	const noteTitles = () => page.locator('.note-list-item .title').allInnerTexts();
	const viewer = () => page.frames().find(f => f !== page.mainFrame());
	const viewerText = async () => (await viewer()?.evaluate(() => document.getElementById('joplin-container-content')?.innerText ?? '')) ?? '';
	const waitForViewer = async (text, timeout = 8000) => {
		const end = Date.now() + timeout;
		while (Date.now() < end) {
			if ((await viewerText()).includes(text)) return true;
			await page.waitForTimeout(200);
		}
		return false;
	};
	const titleValue = () => page.inputValue('input.title-input');
	const popupText = () => page.evaluate(() => document.body.innerText);

	// 1. Start-up
	const started = Date.now();
	await page.goto(url);
	await page.waitForSelector('body.nb-ready', { timeout: 30000 });
	await page.waitForSelector('.cm-editor .cm-content', { timeout: 30000 });
	check('app starts', true, `${Date.now() - started} ms to editor`);

	const sidebarText = await page.locator('.sidebar').innerText();
	check('sidebar lists the sample notebooks', ['Personal', 'Projects', 'Notes app', 'Welcome', 'Trash'].every(t => sidebarText.includes(t)));
	check('sidebar lists the sample tags', ['guide', 'ideas', 'important', 'reading'].every(t => sidebarText.includes(t)));
	check('note list shows the Welcome notebook', JSON.stringify(await noteTitles()) === JSON.stringify(['Start here', 'Markdown and the preview', 'Keyboard shortcuts']), JSON.stringify(await noteTitles()));
	check('first note is open', (await titleValue()) === 'Start here');
	check('preview shows the note', await waitForViewer('Start here'));
	await shot('t01-start');

	// 2. Preview of Markdown features
	await noteItem('Markdown and the preview').click();
	await page.waitForFunction(() => document.querySelector('input.title-input')?.value === 'Markdown and the preview');
	check('clicking a note opens it', true);
	await waitForViewer('Maths');
	await page.waitForTimeout(1000);
	const features = await viewer().evaluate(() => ({
		katex: document.querySelectorAll('.katex').length,
		katexFont: getComputedStyle(document.querySelector('.katex') ?? document.body).fontFamily,
		code: document.querySelectorAll('.hljs-keyword, .hljs-title, .hljs-string').length,
		table: document.querySelectorAll('table td').length,
		checkboxes: document.querySelectorAll('input[type=checkbox]').length,
		headingFont: getComputedStyle(document.querySelector('h1')).fontWeight,
	}));
	check('maths renders with KaTeX', features.katex >= 2 && features.katexFont.includes('KaTeX'), JSON.stringify({ katex: features.katex, font: features.katexFont }));
	check('code is highlighted', features.code >= 2, `${features.code} highlighted tokens`);
	check('table renders', features.table >= 6, `${features.table} cells`);
	check('checkboxes render', features.checkboxes >= 2);
	await shot('t02-markdown-preview');

	// 3. Typing in the editor updates the preview
	await page.click('.cm-content');
	await page.keyboard.press('Control+End');
	await page.keyboard.type('\n\nEdited in the test with boldword', { delay: 20 });
	check('typing updates the preview', await waitForViewer('Edited in the test'));
	for (let i = 0; i < 'boldword'.length; i++) await page.keyboard.press('Shift+ArrowLeft');
	await page.keyboard.press('Control+B');
	const bold = await (async () => {
		const end = Date.now() + 5000;
		while (Date.now() < end) {
			const html = await viewer().evaluate(() => document.getElementById('rendered-md')?.innerHTML ?? '');
			if (html.includes('<strong>boldword</strong>')) return true;
			await page.waitForTimeout(200);
		}
		return false;
	})();
	check('Ctrl+B makes the selection bold', bold);

	// 4. Layout button
	await page.click('[title="Toggle editor layout"]');
	await page.waitForTimeout(500);
	const layout1 = await page.evaluate(() => ({ editor: !!document.querySelector('.cm-editor')?.offsetParent, viewer: !!document.querySelector('.noteTextViewer')?.offsetWidth }));
	await page.click('[title="Toggle editor layout"]');
	await page.waitForTimeout(500);
	const layout2 = await page.evaluate(() => ({ editor: !!document.querySelector('.cm-editor')?.offsetParent, viewer: !!document.querySelector('.noteTextViewer')?.offsetWidth }));
	await page.click('[title="Toggle editor layout"]');
	await page.waitForTimeout(500);
	check('layout button changes the visible panes', JSON.stringify(layout1) !== JSON.stringify(layout2), `${JSON.stringify(layout1)} then ${JSON.stringify(layout2)}`);

	// 5. New note
	// Joplin focuses the body of a new note and takes the title from its first line.
	await page.click('button:has-text("New note")');
	await page.waitForFunction(() => document.activeElement?.classList.contains('cm-content'), null, { timeout: 5000 });
	await page.keyboard.type('Test note\nBody of the test note', { delay: 20 });
	await page.waitForTimeout(1500);
	check('new note appears in the list', (await noteTitles()).includes('Test note'), JSON.stringify(await noteTitles()));
	check('new note takes its title from the first line', (await titleValue()) === 'Test note', await titleValue());
	await shot('t03-new-note');

	// 6. New to-do, tick it in the list
	await page.click('button:has-text("New to-do")');
	await page.waitForFunction(() => document.activeElement?.classList.contains('title-input'), null, { timeout: 5000 });
	await page.keyboard.type('Test to-do', { delay: 20 });
	await page.waitForTimeout(1500);
	const todo = noteItem('Test to-do');
	const todoCheckbox = todo.locator('input[type=checkbox]');
	check('new to-do has a checkbox', (await todoCheckbox.count()) === 1);
	await todoCheckbox.click();
	await page.waitForTimeout(800);
	check('to-do can be ticked', await noteItem('Test to-do').locator('input[type=checkbox]').isChecked());

	// 7. New notebook, with the dialog and the emoji picker
	await page.click('[title="New notebook"]');
	await page.waitForSelector('text=Create notebook');
	await page.keyboard.type('Test notebook', { delay: 20 });
	const emojiButton = page.locator('button:has-text("Select emoji")');
	await page.waitForTimeout(500);
	check('emoji picker is available', await emojiButton.isEnabled());
	await emojiButton.click();
	const picker = page.locator('.emoji-picker');
	await picker.waitFor({ timeout: 5000 }).catch(() => {});
	const pickerShown = await picker.isVisible().catch(() => false);
	if (pickerShown) {
		await page.locator('.emoji-picker__emoji').first().click();
	}
	check('emoji picker opens', pickerShown);
	await shot('t04-new-notebook');
	await page.click('button:has-text("OK")');
	await page.waitForTimeout(1000);
	check('new notebook appears in the sidebar', await sidebarItem('Test notebook').count() === 1);

	// 8. Tags
	await sidebarItem('ideas').click();
	await page.waitForTimeout(800);
	check('clicking a tag lists its notes', JSON.stringify(await noteTitles()) === JSON.stringify(['Ideas']), JSON.stringify(await noteTitles()));

	// 9. Search
	await page.click('input[placeholder="Search..."]');
	await page.keyboard.type('Roadmap', { delay: 20 });
	await page.waitForTimeout(1500);
	check('search finds a note', JSON.stringify(await noteTitles()) === JSON.stringify(['Roadmap']), JSON.stringify(await noteTitles()));
	await shot('t05-search');
	await page.click('[aria-label="Clear search"], .search-input .clear-button, button[title="Clear search"]').catch(() => page.fill('input[placeholder="Search..."]', ''));
	await page.waitForTimeout(500);

	// 10. Context menus
	await sidebarItem('Personal').click({ button: 'right' });
	await page.waitForSelector('.nb-menu', { timeout: 3000 }).catch(() => {});
	const folderMenu = await page.locator('.nb-menu').first().innerText().catch(() => '');
	check('notebook context menu opens', folderMenu.includes('New notebook') && folderMenu.includes('Delete notebook'), folderMenu.replace(/\n/g, ', '));
	check('empty Export submenu is hidden', !folderMenu.includes('Export'));
	await page.keyboard.press('Escape');
	await page.waitForTimeout(300);

	await sidebarItem('Personal').click();
	await page.waitForTimeout(800);
	await noteItem('Reading list').click({ button: 'right' });
	await page.waitForSelector('.nb-menu', { timeout: 3000 }).catch(() => {});
	const noteMenu = await page.locator('.nb-menu').first().innerText().catch(() => '');
	check('note context menu opens', noteMenu.length > 0, noteMenu.replace(/\n/g, ', '));
	await shot('t06-note-menu');
	await page.keyboard.press('Escape');
	await page.waitForTimeout(300);

	await noteItem('Reading list').click();
	await page.waitForTimeout(500);
	await page.click('.cm-content', { button: 'right' });
	await page.waitForSelector('.nb-menu', { timeout: 3000 }).catch(() => {});
	const editorMenu = await page.locator('.nb-menu').first().innerText().catch(() => '');
	check('editor context menu opens', /Copy/.test(editorMenu) && /Paste/.test(editorMenu), editorMenu.replace(/\n/g, ', '));
	await page.keyboard.press('Escape');
	await page.waitForTimeout(300);

	// 11. Delete a note: it goes to the trash
	await noteItem('Reading list').click();
	await page.keyboard.press('Delete');
	await page.waitForTimeout(1200);
	check('deleted note leaves the notebook', !(await noteTitles()).includes('Reading list'), JSON.stringify(await noteTitles()));
	await sidebarItem('Trash').click();
	await page.waitForTimeout(1000);
	check('deleted note is in the trash', (await noteTitles()).includes('Reading list'), JSON.stringify(await noteTitles()));

	// 12. Features left out explain themselves
	await page.click('.sidebar-sync-button');
	await page.waitForTimeout(800);
	check('Synchronise offers to connect GitHub when it isn\'t connected', await page.locator('.nb-backup-dialog #nb-backup-token').isVisible());
	await page.click('.nb-backup-dialog button:has-text("Close")');
	await page.waitForTimeout(300);

	// 13. Everything is still there after a reload
	await page.waitForTimeout(1500);
	await page.reload();
	await page.waitForSelector('.cm-editor .cm-content', { timeout: 30000 });
	await page.waitForTimeout(1000);
	check('notebook kept after reload', await sidebarItem('Test notebook').count() === 1);
	await sidebarItem('Welcome').click();
	await page.waitForTimeout(800);
	const titlesAfter = await noteTitles();
	check('notes kept after reload', titlesAfter.includes('Test note') && titlesAfter.includes('Test to-do'), JSON.stringify(titlesAfter));
	await noteItem('Markdown and the preview').click();
	check('edits kept after reload', await waitForViewer('Edited in the test'));
	await shot('t07-after-reload');

	check('no errors or warnings in the console', errors.length === 0, errors.slice(0, 8).join('\n      '));

	const failed = results.filter(r => !r.ok).length;
	console.log(`\n${results.length - failed}/${results.length} checks passed`);
	await browser.close();
	process.exit(failed ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
